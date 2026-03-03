<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class AttachmentService
{
    /**
     * Check if encryption is enabled
     */
    private function isEncryptionEnabled(): bool
    {
        return env('ATTACHMENT_ENCRYPTION_ENABLED', true);
    }
    /**
     * Handle file upload with compression and encryption
     */
    public function handleUpload(UploadedFile $file, string $recordId, string $recordType): array
    {
        $originalName = $file->getClientOriginalName();
        $mime = $file->getMimeType();
        $originalSize = $file->getSize();
        $storedName = Str::uuid()->toString() . '.dat';
        $storagePath = "personnel_records/{$recordId}/{$recordType}/" . $storedName;

        // Get original file content
        $originalContent = file_get_contents($file->getRealPath());

        // ---- Compression based on file type ----
        $compressedData = null;
        $isCompressed = false;
        $compressionMethod = 'none';

        if ($this->isImage($mime)) {
            $compressedData = $this->compressImage($file, $mime);
            if ($compressedData !== null && strlen($compressedData) < $originalSize) {
                $isCompressed = true;
                $compressionMethod = 'image';
            }
        } elseif ($mime === 'application/pdf') {
            $compressedData = $this->compressPdf($file);
            if ($compressedData !== null && strlen($compressedData) < $originalSize) {
                $isCompressed = true;
                $compressionMethod = 'pdf';
            }
        } else {
            // Try gzip compression for other files (always available)
            $gzCompressed = gzencode($originalContent, 9);
            if ($gzCompressed !== false && strlen($gzCompressed) < $originalSize) {
                $compressedData = $gzCompressed;
                $isCompressed = true;
                $compressionMethod = 'gzip';
            }
        }

        // Use compressed data if smaller, otherwise original
        $dataToStore = ($isCompressed && $compressedData !== null) ? $compressedData : $originalContent;
        $compressedSize = strlen($dataToStore);

        // Encrypt the data if enabled
        $dataToSave = $this->isEncryptionEnabled() 
            ? $this->encryptRaw($dataToStore) 
            : $dataToStore;

        // Store file
        Storage::disk('local')->put($storagePath, $dataToSave);

        Log::info("File Upload: {$originalName}", [
            'original_size' => $this->formatBytes($originalSize),
            'compressed_size' => $this->formatBytes($compressedSize),
            'final_size' => $this->formatBytes(strlen($dataToSave)),
            'compression_method' => $compressionMethod,
            'compression_ratio' => $isCompressed ? round((1 - $compressedSize / $originalSize) * 100, 2) . '%' : 'none',
            'encrypted' => $this->isEncryptionEnabled(),
        ]);

        return [
            'original_name' => $originalName,
            'stored_name' => $storedName,
            'mime_type' => $mime,
            'original_size' => $originalSize,
            'compressed_size' => $compressedSize,
            'is_compressed' => $isCompressed ? 'true' : 'false',
            'storage_path' => $storagePath,
            'compression_method' => $compressionMethod,
        ];
    }

    /**
     * Retrieve and decrypt a file
     */
    public function retrieveFile(string $storagePath, string $isCompressed, string $mimeType): string|false
    {
        if (!Storage::disk('local')->exists($storagePath)) {
            return false;
        }

        $storedContent = Storage::disk('local')->get($storagePath);
        
        // Decrypt if encryption is enabled
        $decryptedContent = $this->isEncryptionEnabled() 
            ? $this->decryptRaw($storedContent) 
            : $storedContent;
            
        if ($decryptedContent === false) {
            return false;
        }

        // Decompress if needed
        if ($isCompressed === 'true') {
            // Try gzip decompression first
            $decompressed = @gzdecode($decryptedContent);
            if ($decompressed !== false) {
                return $decompressed;
            }
            // For image/pdf compression, data is already in final format
        }

        return $decryptedContent;
    }

    /**
     * Check if mime type is an image
     */
    private function isImage(string $mime): bool
    {
        return str_starts_with($mime, 'image/') && 
               in_array($mime, ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp']);
    }

    /**
     * Compress image using Intervention Image (if available) or GD
     */
    private function compressImage(UploadedFile $file, string $mime): ?string
    {
        try {
            // Check if Intervention Image is available
            if (class_exists('Intervention\Image\Facades\Image')) {
                $image = \Intervention\Image\Facades\Image::make($file);
                
                // Resize if too large (max 2000px on longest side)
                $image->resize(2000, 2000, function ($constraint) {
                    $constraint->aspectRatio();
                    $constraint->upsize();
                });
                
                // Encode with quality 85 (good balance)
                return $image->encode('jpg', 85)->__toString();
            }

            // Fallback to GD library
            return $this->compressImageGD($file, $mime);
        } catch (\Exception $e) {
            Log::warning("Image compression failed: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Compress image using GD library (fallback)
     */
    private function compressImageGD(UploadedFile $file, string $mime): ?string
    {
        try {
            $source = match($mime) {
                'image/jpeg', 'image/jpg' => imagecreatefromjpeg($file->getRealPath()),
                'image/png' => imagecreatefrompng($file->getRealPath()),
                'image/gif' => imagecreatefromgif($file->getRealPath()),
                'image/webp' => imagecreatefromwebp($file->getRealPath()),
                default => null,
            };

            if ($source === null) {
                return null;
            }

            // Start output buffering
            ob_start();
            imagejpeg($source, null, 85);
            $data = ob_get_clean();
            imagedestroy($source);

            return $data;
        } catch (\Exception $e) {
            Log::warning("GD Image compression failed: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Compress PDF using Imagick + FPDI approach (converts pages to compressed images)
     * Falls back to Ghostscript if Imagick is not available
     */
    private function compressPdf(UploadedFile $file): ?string
    {
        // Try Imagick + FPDI approach first (best for scanned documents)
        $result = $this->compressPdfWithImagick($file);
        if ($result !== null) {
            return $result;
        }

        // Fallback to Ghostscript
        $result = $this->compressPdfWithGhostscript($file);
        if ($result !== null) {
            return $result;
        }

        Log::info("PDF compression: No compression method available, using original");
        return null;
    }

    /**
     * Compress PDF using Imagick - converts pages to compressed JPEG images
     * Excellent for scanned documents
     */
    private function compressPdfWithImagick(UploadedFile $file): ?string
    {
        // Check if Imagick is available
        if (!extension_loaded('imagick')) {
            Log::info("PDF compression: Imagick extension not available");
            return null;
        }

        // Check if FPDI is available
        if (!class_exists(\setasign\Fpdi\Fpdi::class)) {
            Log::info("PDF compression: FPDI not available");
            return null;
        }

        try {
            $inputPath = $file->getRealPath();
            $tempDir = storage_path('app/tmp/pdf_compression');
            
            // Create temp directory if not exists
            if (!is_dir($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            $uniqueId = Str::uuid()->toString();
            $imageFiles = [];

            // Convert PDF pages to images using Imagick
            $imagick = new \Imagick();
            $imagick->setResolution(200, 200); // 200 DPI - better quality
            $imagick->readImage($inputPath);

            $pageCount = $imagick->getNumberImages();
            Log::info("PDF compression: Processing {$pageCount} pages with Imagick");

            // Process each page
            for ($i = 0; $i < $pageCount; $i++) {
                $imagick->setIteratorIndex($i);
                
                // Convert to JPEG with compression
                $imagick->setImageFormat('jpeg');
                $imagick->setImageCompression(\Imagick::COMPRESSION_JPEG);
                $imagick->setImageCompressionQuality(85); // 85% quality - better readability
                $imagick->setImageBackgroundColor('white');
                $imagick->setImageAlphaChannel(\Imagick::ALPHACHANNEL_REMOVE);
                $imagick->mergeImageLayers(\Imagick::LAYERMETHOD_FLATTEN);
                
                $imagePath = "{$tempDir}/{$uniqueId}_page_{$i}.jpg";
                $imagick->writeImage($imagePath);
                $imageFiles[] = $imagePath;
            }

            $imagick->clear();
            $imagick->destroy();

            // Reassemble images into PDF using FPDI/FPDF
            $pdf = new \setasign\Fpdi\Fpdi();
            
            foreach ($imageFiles as $imagePath) {
                // Get image dimensions
                list($width, $height) = getimagesize($imagePath);
                
                // Calculate page size (convert pixels to mm at 200 DPI)
                $dpi = 200;
                $pageWidth = ($width / $dpi) * 25.4;
                $pageHeight = ($height / $dpi) * 25.4;
                
                // Add page with correct orientation
                $orientation = $pageWidth > $pageHeight ? 'L' : 'P';
                $pdf->AddPage($orientation, [$pageWidth, $pageHeight]);
                
                // Add image to fill the page
                $pdf->Image($imagePath, 0, 0, $pageWidth, $pageHeight);
            }

            // Output to string
            $compressedPdf = $pdf->Output('S');

            // Clean up temp files
            foreach ($imageFiles as $imagePath) {
                @unlink($imagePath);
            }

            Log::info("PDF compression: Imagick method successful", [
                'pages' => $pageCount,
                'original_size' => $this->formatBytes($file->getSize()),
                'compressed_size' => $this->formatBytes(strlen($compressedPdf)),
            ]);

            return $compressedPdf;

        } catch (\ImagickException $e) {
            Log::warning("PDF compression with Imagick failed: " . $e->getMessage());
            // Clean up any temp files on error
            if (isset($imageFiles)) {
                foreach ($imageFiles as $imagePath) {
                    @unlink($imagePath);
                }
            }
            return null;
        } catch (\Exception $e) {
            Log::warning("PDF compression with Imagick failed: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Compress PDF using Ghostscript (fallback method)
     */
    private function compressPdfWithGhostscript(UploadedFile $file): ?string
    {
        try {
            // Check if Ghostscript is available
            $gsPath = $this->findGhostscript();
            if ($gsPath === null) {
                Log::info("PDF compression: Ghostscript not found");
                return null;
            }

            $input = $file->getRealPath();
            $tempDir = storage_path('app/tmp');
            
            // Create temp directory if not exists
            if (!is_dir($tempDir)) {
                mkdir($tempDir, 0755, true);
            }

            $output = $tempDir . '/' . Str::uuid() . '.pdf';

            // Ghostscript command for PDF compression
            // /printer = high quality (300 DPI), /ebook = medium (150 DPI), /screen = low (72 DPI)
            $cmd = sprintf(
                '"%s" -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/printer -dNOPAUSE -dQUIET -dBATCH -sOutputFile="%s" "%s" 2>&1',
                $gsPath,
                $output,
                $input
            );

            exec($cmd, $outputLines, $returnCode);

            if ($returnCode !== 0 || !file_exists($output)) {
                Log::warning("Ghostscript compression failed: " . implode("\n", $outputLines));
                return null;
            }

            $compressedData = file_get_contents($output);
            
            // Clean up temp file
            @unlink($output);

            Log::info("PDF compression: Ghostscript method successful");

            return $compressedData;
        } catch (\Exception $e) {
            Log::warning("PDF compression with Ghostscript failed: " . $e->getMessage());
            return null;
        }
    }

    /**
     * Find Ghostscript executable path
     */
    private function findGhostscript(): ?string
    {
        // Windows paths
        $windowsPaths = [
            'C:\\Program Files\\gs\\gs10.02.1\\bin\\gswin64c.exe',
            'C:\\Program Files\\gs\\gs10.01.2\\bin\\gswin64c.exe',
            'C:\\Program Files\\gs\\gs9.56.1\\bin\\gswin64c.exe',
            'C:\\Program Files (x86)\\gs\\gs10.02.1\\bin\\gswin32c.exe',
            'gswin64c',
            'gswin32c',
        ];

        // Linux/Mac paths
        $unixPaths = [
            '/usr/bin/gs',
            '/usr/local/bin/gs',
            'gs',
        ];

        $paths = PHP_OS_FAMILY === 'Windows' ? $windowsPaths : $unixPaths;

        foreach ($paths as $path) {
            if (file_exists($path) || $this->commandExists($path)) {
                return $path;
            }
        }

        return null;
    }

    /**
     * Check if a command exists in PATH
     */
    private function commandExists(string $command): bool
    {
        $whereCmd = PHP_OS_FAMILY === 'Windows' ? 'where' : 'which';
        exec("$whereCmd $command 2>&1", $output, $returnCode);
        return $returnCode === 0;
    }

    /**
     * Encrypt data using AES-256-CBC
     */
    private function encryptRaw(string $data): string
    {
        $key = config('app.key');
        if (Str::startsWith($key, 'base64:')) {
            $key = base64_decode(substr($key, 7));
        }
        
        $cipher = 'AES-256-CBC';
        $ivLength = openssl_cipher_iv_length($cipher);
        $iv = random_bytes($ivLength);
        
        $encrypted = openssl_encrypt(
            $data,
            $cipher,
            $key,
            OPENSSL_RAW_DATA,
            $iv
        );
        
        return $iv . $encrypted;
    }

    /**
     * Decrypt data
     */
    private function decryptRaw(string $data): string|false
    {
        $key = config('app.key');
        if (Str::startsWith($key, 'base64:')) {
            $key = base64_decode(substr($key, 7));
        }
        
        $cipher = 'AES-256-CBC';
        $ivLength = openssl_cipher_iv_length($cipher);
        
        $iv = substr($data, 0, $ivLength);
        $encrypted = substr($data, $ivLength);
        
        return openssl_decrypt(
            $encrypted,
            $cipher,
            $key,
            OPENSSL_RAW_DATA,
            $iv
        );
    }

    /**
     * Format bytes to human-readable
     */
    private function formatBytes(int $bytes, int $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        
        $bytes = max($bytes, 0);
        $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
        $pow = min($pow, count($units) - 1);
        
        $bytes /= pow(1024, $pow);
        
        return round($bytes, $precision) . ' ' . $units[$pow];
    }
}
