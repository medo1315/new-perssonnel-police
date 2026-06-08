<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use App\Models\Personnel;
use App\Models\PersonnelRecord;
use App\Models\PersonnelRecordAttachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Yajra\DataTables\Facades\DataTables;
use setasign\Fpdi\Fpdi;
use App\Services\AttachmentService;

class PersonRecordController extends Controller
{
    public function index()
    {
        return Inertia::render('dashboard/records/all');
    }
    public function allpersonswithrecords(Request $request)
        {
        $recordType = $request->input('record_type');
        $search = $request->input('search.value', '');

        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::with('rank', 'department', 'subDepartment.parent', 'governorate');
        
        if (!$request->has('include_transferred') || $request->input('include_transferred') != '1') {
            $query->doesntHaveExternalTransfers();
        }

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        // Apply search filter
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'name', $search);
                $q->orWhere('police_number', 'like', '%' . $search . '%');
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'rank', 'title', $search);
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'subDepartment', 'name', $search);
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'governorate', 'governate_name', $search);
            });
        }

        // Apply filters if provided
        if ($request->has('department_id') && $request->input('department_id') !== null) {
            $query->where('department_id', $request->input('department_id'));
        }
        if ($request->has('sub_department_id') && $request->input('sub_department_id') !== null) {
            $query->where('sub_department_id', $request->input('sub_department_id'));
        }
        if ($request->has('rank_id') && $request->input('rank_id') !== null) {
            $query->where('rank_id', $request->input('rank_id'));
        }
        if ($request->has('governorate_id') && $request->input('governorate_id') !== null) {
            $query->where('governorate_id', $request->input('governorate_id'));
        }

        return DataTables::of($query)
            ->addColumn('rank', function($row) {
                return $row->rank ? $row->rank->title : '-';
            })
            ->addColumn('sub_department', function($row) {
                return $row->subDepartment ? $row->subDepartment->full_name : '-';
            })
            ->addColumn('governorate', function($row) {
                return $row->governorate ? $row->governorate->governate_name : '-';
            })
            ->addColumn('records_count', function($row) use ($recordType) {
                if ($recordType) {
                    return PersonnelRecord::where('personnel_id', $row->id)
                        ->where('record_type', $recordType)
                        ->withCount('attachments')
                        ->get()
                        ->sum('attachments_count');
                }
                return PersonnelRecord::where('personnel_id', $row->id)
                    ->withCount('attachments')
                    ->get()
                    ->sum('attachments_count');
            })
            ->make(true);
    }
    public function store_record(Request $request)
    {
        Log::info('Upload Attempt:', [
            'has_files' => $request->hasFile('files'),
            'files_count' => count($request->file('files', [])),
            'all_data' => $request->except('files'),
            'post_max' => ini_get('post_max_size'),
            'upload_max' => ini_get('upload_max_filesize')
        ]);

        if ($request->hasFile('files')) {
            foreach ($request->file('files') as $index => $file) {
                Log::info("File $index detail:", [
                    'name' => $file->getClientOriginalName(),
                    'size' => $file->getSize(),
                    'error' => $file->getError(),
                    'isValid' => $file->isValid(),
                    'mime' => $file->getMimeType()
                ]);
            }
        }

        $validator = \Illuminate\Support\Facades\Validator::make($request->all(), [
            'personnel_id' => 'required|exists:personnel,id',
            'record_type' => 'required|string',
            'files' => 'required|array|min:1',
            'files.*' => 'file',
            'descriptions' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            Log::error('Upload Validation Failed:', $validator->errors()->toArray());
            return response()->json([
                'success' => false,
                'message' => 'فشلت عملية التحقق من الملفات',
                'errors' => $validator->errors()
            ], 422);
        }

        $request->validate([
            'personnel_id' => 'required|exists:personnel,id',
            'record_type' => 'required|string',
            'files' => 'required|array|min:1',
            'files.*' => 'file',
            'descriptions' => 'nullable|array',
        ]);

        // Create or find existing record for this person and type
        $record = PersonnelRecord::firstOrCreate([
            'personnel_id' => $request->personnel_id,
            'record_type' => $request->record_type,
        ], [
            'description' => ''
        ]);

        $uploadedFiles = [];
        $files = $request->file('files');
        $descriptions = $request->input('descriptions', []);

        // Use AttachmentService for handling uploads
        $attachmentService = new \App\Services\AttachmentService();

        foreach ($files as $index => $file) {
            // Handle upload with compression and encryption
            $uploadResult = $attachmentService->handleUpload(
                $file,
                $request->personnel_id,
                $request->record_type
            );

            $attachment = PersonnelRecordAttachment::create([
                'personnel_record_id' => $record->id,
                'file_name' => $uploadResult['original_name'],
                'stored_name' => $uploadResult['stored_name'],
                'file_type' => $uploadResult['mime_type'],
                'file_size' => $uploadResult['original_size'],
                'file_url' => '',
                'compressed_size' => $uploadResult['compressed_size'],
                'is_compressed' => $uploadResult['is_compressed'],
                'storage_path' => $uploadResult['storage_path'],
            ]);

            $uploadedFiles[] = $attachment;
        }

        return response()->json([
            'success' => true,
            'message' => 'تم حفظ الملفات بنجاح',
            'record' => $record->load('attachments'),
            'uploaded_count' => count($uploadedFiles),
        ]);
    }

    /**
     * View/Download an attachment by ID
     * Decrypts and decompresses the file before serving
     */
    public function view_attachment($id)
    {
        $attachment = PersonnelRecordAttachment::findOrFail($id);

        $attachmentService = new \App\Services\AttachmentService();
        $content = $attachmentService->retrieveFile(
            $attachment->storage_path,
            $attachment->is_compressed,
            $attachment->file_type
        );

        if ($content === false) {
            abort(500, 'فشل استرجاع الملف');
        }

        return response($content)
            ->header('Content-Type', $attachment->file_type)
            ->header('Content-Disposition', 'inline; filename="' . $attachment->file_name . '"')
            ->header('Content-Length', strlen($content));
    }

    /**
     * Download an attachment by ID (forces download instead of inline view)
     */
    public function download_attachment($id)
    {
        $attachment = PersonnelRecordAttachment::findOrFail($id);

        $attachmentService = new \App\Services\AttachmentService();
        $content = $attachmentService->retrieveFile(
            $attachment->storage_path,
            $attachment->is_compressed,
            $attachment->file_type
        );

        if ($content === false) {
            abort(500, 'فشل استرجاع الملف');
        }

        return response($content)
            ->header('Content-Type', $attachment->file_type)
            ->header('Content-Disposition', 'attachment; filename="' . $attachment->file_name . '"')
            ->header('Content-Length', strlen($content));
    }

    /**
     * Get attachments by personnel ID and record type
     */
    public function get_attachments(Request $request)
    {
        $request->validate([
            'personnel_id' => 'required|exists:personnel,id',
            'record_type' => 'nullable|string',
        ]);

        $query = PersonnelRecord::with('attachments')
            ->where('personnel_id', $request->personnel_id);

        // Filter by record_type if provided
        if ($request->record_type) {
            $query->where('record_type', $request->record_type);
        }

        $records = $query->get();
        
        // Flatten all attachments from all records
        $attachments = $records->flatMap(function($record) {
            return $record->attachments;
        });
        
        // Add 'added_by' info from activity log for each attachment
        $attachmentsWithAddedBy = $attachments->map(function($attachment) {
            // Query activity log for the 'created' event of this attachment
            $activity = \Spatie\Activitylog\Models\Activity::where('subject_type', PersonnelRecordAttachment::class)
                ->where('subject_id', $attachment->id)
                ->where('description', 'created')
                ->with('causer')
                ->first();
            
            $attachmentArray = $attachment->toArray();
            $attachmentArray['added_by'] = $activity?->causer?->name ?? 'غير معروف';
            $attachmentArray['added_by_id'] = $activity?->causer?->id ?? null;
            
            return $attachmentArray;
        });
        
        return response()->json([
            'success' => true,
            'records_count' => $records->count(),
            'attachments' => $attachmentsWithAddedBy,
        ]);
    }

    /**
     * Delete an attachment
     */
    public function delete_attachment($id)
    {
        $attachment = PersonnelRecordAttachment::findOrFail($id);
        
        // Delete the file from storage
        if (Storage::exists($attachment->storage_path)) {
            Storage::delete($attachment->storage_path);
        }
        
        // Delete the database record
        $attachment->delete();
        
        return response()->json([
            'success' => true,
            'message' => 'تم حذف المرفق بنجاح',
        ]);
    }

    public function exportPdf(Request $request)
    {
        ini_set('memory_limit', '1024M');
        $search = $request->input('search');
        if (is_array($search)) {
            $search = $search['value'] ?? '';
        }
        $recordType = $request->input('record_type');
        $defaultDept = \App\Models\Department::where('default', true)->first();
        $defaultDeptId = $defaultDept ? $defaultDept->id : null;

        $query = Personnel::query();

        if ($defaultDeptId) {
            $query->where('department_id', $defaultDeptId);
        }

        // Apply search filter (Same as allpersonswithrecords)
        if (!empty($search)) {
            $query->where(function($q) use ($search) {
                \App\Helpers\ArabicHelper::wrapSearchQuery($q, 'name', $search);
                $q->orWhere('police_number', 'like', '%' . $search . '%');
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'rank', 'title', $search);
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'subDepartment', 'name', $search);
                \App\Helpers\ArabicHelper::wrapHasSearchQuery($q, 'governorate', 'governate_name', $search);
            });
        }
        
        $personnelIds = $query->pluck('id');

        $attachmentQuery = PersonnelRecordAttachment::with('record.personnel')
            ->whereHas('record', function($q) use ($personnelIds, $recordType) {
                $q->whereIn('personnel_id', $personnelIds);
                if ($recordType) {
                    $q->where('record_type', $recordType);
                }
            });

        $attachments = $attachmentQuery->get();

        if ($attachments->isEmpty()) {
            return back()->with('error', 'لا توجد مرفقات للعرض');
        }

        $pdf = new Fpdi();
        $attachmentService = new AttachmentService();
        $tempFiles = [];

        // Try to set font - Arial is standard in FPDF
        $pdf->SetFont('Arial', '', 12);
        $pdf->SetAutoPageBreak(false);

        foreach ($attachments as $attachment) {
            $tempPath = null;
            try {
                $content = $attachmentService->retrieveFile(
                    $attachment->storage_path,
                    $attachment->is_compressed,
                    $attachment->file_type
                );

                if (!$content) continue;

                $lowerType = strtolower($attachment->file_type);
                $extension = '';
                // Pre-detect extension for temp filename (important for getimagesize)
                if (strpos($lowerType, 'image/jpeg') !== false || strpos($lowerType, 'image/jpg') !== false) {
                    $extension = '.jpg';
                } elseif (strpos($lowerType, 'image/png') !== false) {
                    $extension = '.png';
                } elseif (strpos($lowerType, 'image/gif') !== false) {
                    $extension = '.gif';
                } elseif ($lowerType === 'application/pdf') {
                    $extension = '.pdf';
                }

                // If no extension detected, we might still try to process?
                // But without extension, temp file might confuse tools.
                // Fallback to .bin or skip if strict?
                // Let's try to be lenient and check content later.
                if (!$extension) {
                     // Try to see if it's an image by getimagesize on raw data? No, need file methods.
                     // Just skip for now or log warning.
                     $pdf->AddPage();
                     $pdf->SetFont('Arial', 'B', 14);
                     $pdf->Cell(0, 10, "File: " . $attachment->file_name, 0, 1);
                     $pdf->SetFont('Arial', '', 12);
                     $pdf->MultiCell(0, 10, "Format ($lowerType) not supported for PDF export.");
                     continue;
                }

                // Save temp file
                $tempPath = tempnam(sys_get_temp_dir(), 'att_'); 
                $newTempPath = $tempPath . $extension;
                rename($tempPath, $newTempPath);
                $tempPath = $newTempPath;
                
                file_put_contents($tempPath, $content);
                $tempFiles[] = $tempPath;

                // Check if it's a PDF based on MIME first
                if ($extension === '.pdf') {
                    $pageCount = $pdf->setSourceFile($tempPath);
                    for ($pageNo = 1; $pageNo <= $pageCount; $pageNo++) {
                        $templateId = $pdf->importPage($pageNo);
                        $size = $pdf->getTemplateSize($templateId);
                        
                        $orientation = $size['width'] > $size['height'] ? 'L' : 'P';
                        $pdf->AddPage($orientation, [$size['width'], $size['height']]);
                        $pdf->useTemplate($templateId);
                    }
                } else {
                    // Try to detect as image
                    $imgInfo = @getimagesize($tempPath);
                    if ($imgInfo) {
                        $mime = $imgInfo['mime'];
                        $realType = '';
                        if ($mime == 'image/jpeg') $realType = 'JPG';
                        elseif ($mime == 'image/png') $realType = 'PNG';
                        elseif ($mime == 'image/gif') $realType = 'GIF';
                        
                        if ($realType) {
                            $pdf->AddPage();
                            
                            $maxWidth = 190;
                            $maxHeight = 260; // Space for 260mm height (leaving ~37mm for margins/caption)
                            
                            list($pxW, $pxH) = $imgInfo;
                            
                            // Logic: If we say w=190, h=0 -> FPDF calcs H.
                            // If calculated H > 260, we must limit by H.
                            // Ratio = w / h.
                            // Box Ratio = 190 / 260 = ~0.73
                            
                            $ratio = $pxW / $pxH;
                            $boxRatio = $maxWidth / $maxHeight;
                            
                            if ($ratio > $boxRatio) {
                                // Image wider -> Fit to Width
                                $w = $maxWidth;
                                $h = 0;
                            } else {
                                // Image taller -> Fit to Height
                                $h = $maxHeight;
                                $w = 0;
                            }
                            
                            $pdf->Image($tempPath, 10, 10, $w, $h, $realType);
                            
                            $pdf->SetXY(10, 275); // Fixed position near bottom
                            $pdf->Cell(0, 10, $attachment->file_name, 0, 0, 'C');
                        } else {
                            throw new \Exception("Detected image type ($mime) not supported.");
                        }
                    } else {
                        // Not an image nor PDF (but had extension?)
                        throw new \Exception("File is not a valid image.");
                    }
                }

            } catch (\Exception $e) {
                // Determine if we need to add a page to show error
                // If this attachment hasn't added pages yet (or failed mid-way)
                // We'll add a page to log the error so user sees it
                $pdf->AddPage();
                $pdf->SetFont('Arial', 'B', 14);
                $pdf->Cell(0, 15, "Error rendering file: " . $attachment->file_name, 0, 1);
                $pdf->SetFont('Arial', '', 10);
                $pdf->MultiCell(0, 10, $e->getMessage());
                Log::error("Export PDF Error: " . $e->getMessage());
            }
        }

        // Cleanup
        foreach ($tempFiles as $file) {
            if (file_exists($file)) @unlink($file);
        }
        
        if ($pdf->PageNo() == 0) {
             // Add one page saying no attachments
             $pdf->AddPage();
             $pdf->Cell(0, 10, "No printable attachments found.");
        }

        return response($pdf->Output('S'), 200)
            ->header('Content-Type', 'application/pdf');
    }
}

