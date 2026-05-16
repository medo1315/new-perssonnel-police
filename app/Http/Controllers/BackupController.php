<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Carbon\Carbon;
use ZipArchive;
use RecursiveIteratorIterator;
use RecursiveDirectoryIterator;

class BackupController extends Controller
{
    public function index()
    {
        $backups = $this->getBackupsList();

        // حساب حجم قاعدة البيانات تقريبياً
        $tables = DB::select('SHOW TABLE STATUS');
        $sizeInBytes = 0;
        foreach ($tables as $table) {
            $sizeInBytes += $table->Data_length + $table->Index_length;
        }

        $databaseSize = number_format($sizeInBytes / 1048576, 2) . ' MB';
        $lastBackup = count($backups) > 0 ? $backups[0]['date'] : null;

        return Inertia::render('dashboard/backup/Backup', [
            'backups' => $backups,
            'last_backup' => $lastBackup,
            'database_size' => $databaseSize,
        ]);
    }

    public function create()
    {
        $result = self::generateBackup('manual');

        if ($result['status'] === 'success') {
            return back()->with('success', $result['message']);
        }

        return back()->with('error', $result['message']);
    }

    public static function generateBackup($type = 'manual')
    {
        try {
            $timestamp = Carbon::now()->format('Y-m-d-H-i-s');
            $backupName = "backup-" . ($type === 'auto' ? 'auto-' : '') . $timestamp;

            $directory = storage_path('app/backups');
            if (!file_exists($directory)) {
                mkdir($directory, 0755, true);
            }

            $sqlFile = $directory . DIRECTORY_SEPARATOR . "{$backupName}.sql";
            $zipFile = $directory . DIRECTORY_SEPARATOR . "{$backupName}.zip";

            // 1. إنشاء نسخة SQL باستخدام PHP
            $sqlContent = self::generateSqlBackup();

            if ($sqlContent === false) {
                Log::error("Backup Failed: Could not generate SQL backup");
                return ['status' => 'error', 'message' => 'فشل إنشاء نسخة قاعدة البيانات.'];
            }

            file_put_contents($sqlFile, $sqlContent);

            if (!file_exists($sqlFile) || filesize($sqlFile) === 0) {
                Log::error("Backup Failed: SQL file not created or empty");
                return ['status' => 'error', 'message' => 'فشل حفظ ملف قاعدة البيانات.'];
            }

            // 2. إنشاء ملف ZIP
            $zip = new ZipArchive();
            if ($zip->open($zipFile, ZipArchive::CREATE | ZipArchive::OVERWRITE) === TRUE) {
                $zip->addFile($sqlFile, "database.sql");

                // إضافة مجلد المرفقات
                $attachmentsPath = storage_path('app/private/personnel_records');
                if (file_exists($attachmentsPath)) {
                    $files = new RecursiveIteratorIterator(
                        new RecursiveDirectoryIterator($attachmentsPath),
                        RecursiveIteratorIterator::LEAVES_ONLY
                        );

                    foreach ($files as $file) {
                        if (!$file->isDir()) {
                            $filePath = $file->getRealPath();
                            $relativePath = 'attachments/' . substr($filePath, strlen($attachmentsPath) + 1);
                            $zip->addFile($filePath, $relativePath);
                        }
                    }
                }

                $zip->close();

                // حذف ملف SQL المؤقت
                if (file_exists($sqlFile)) {
                    unlink($sqlFile);
                }

                Log::info("Backup created successfully: {$backupName}.zip");
                return ['status' => 'success', 'message' => 'تم إنشاء النسخة الاحتياطية بنجاح'];
            }
            else {
                Log::error("Backup Failed: Could not create ZIP file");
                return ['status' => 'error', 'message' => 'فشل إنشاء ملف ZIP.'];
            }
        }
        catch (\Exception $e) {
            Log::error("Backup Failed: " . $e->getMessage());
            return ['status' => 'error', 'message' => 'حدث خطأ: ' . $e->getMessage()];
        }
    }

    /**
     * إنشاء نسخة SQL باستخدام PHP بدون mysqldump
     */
    private static function generateSqlBackup()
    {
        try {
            $sql = "-- Database Backup\n";
            $sql .= "-- Generated: " . Carbon::now()->toDateTimeString() . "\n\n";
            $sql .= "SET FOREIGN_KEY_CHECKS=0;\n\n";

            // الحصول على جميع الجداول
            $tables = DB::select('SHOW TABLES');
            $dbName = env('DB_DATABASE');
            $tableKey = "Tables_in_{$dbName}";

            foreach ($tables as $table) {
                $tableName = $table->$tableKey;

                // الحصول على بنية الجدول
                $createTable = DB::select("SHOW CREATE TABLE `{$tableName}`");
                $sql .= "-- Table: {$tableName}\n";
                $sql .= "DROP TABLE IF EXISTS `{$tableName}`;\n";
                $sql .= $createTable[0]->{ 'Create Table'} . ";\n\n";

                // الحصول على البيانات
                $rows = DB::table($tableName)->get();

                if ($rows->count() > 0) {
                    $sql .= "-- Data for table: {$tableName}\n";

                    foreach ($rows as $row) {
                        $values = [];
                        foreach ((array)$row as $value) {
                            if ($value === null) {
                                $values[] = 'NULL';
                            }
                            else {
                                $values[] = "'" . addslashes($value) . "'";
                            }
                        }

                        $sql .= "INSERT INTO `{$tableName}` VALUES (" . implode(', ', $values) . ");\n";
                    }

                    $sql .= "\n";
                }
            }

            $sql .= "SET FOREIGN_KEY_CHECKS=1;\n";

            return $sql;
        }
        catch (\Exception $e) {
            Log::error("SQL Generation Failed: " . $e->getMessage());
            return false;
        }
    }

    public function download($id)
    {
        $backups = $this->getBackupsList();
        $backup = collect($backups)->firstWhere('id', $id);

        if (!$backup) {
            return abort(404);
        }

        return response()->download(storage_path('app/backups/' . $backup['file_name']));
    }

    public function upload(Request $request)
    {
        $request->validate([
            'file' => 'required|file|mimes:zip|max:512000', // max 500MB
        ]);

        try {
            $file = $request->file('file');
            $timestamp = Carbon::now()->format('Y-m-d-H-i-s');
            $fileName = "backup-uploaded-{$timestamp}.zip";

            $directory = storage_path('app/backups');
            if (!file_exists($directory)) {
                mkdir($directory, 0755, true);
            }

            $file->move($directory, $fileName);

            Log::info("Backup uploaded successfully: {$fileName}");
            return back()->with('success', 'تم رفع النسخة الاحتياطية بنجاح');
        }
        catch (\Exception $e) {
            Log::error("Backup upload failed: " . $e->getMessage());
            return back()->with('error', 'فشل رفع النسخة الاحتياطية');
        }
    }

    public function restore($id)
    {
        try {
            $backups = $this->getBackupsList();
            $backup = collect($backups)->firstWhere('id', $id);

            if (!$backup) {
                return back()->with('error', 'النسخة الاحتياطية غير موجودة');
            }

            $zipPath = storage_path('app/backups/' . $backup['file_name']);

            if (!file_exists($zipPath)) {
                return back()->with('error', 'ملف النسخة الاحتياطية غير موجود');
            }

            // استخراج ملف ZIP
            $extractPath = storage_path('app/backups/temp_restore_' . time());
            $zip = new ZipArchive();

            if ($zip->open($zipPath) === TRUE) {
                $zip->extractTo($extractPath);
                $zip->close();
            }
            else {
                return back()->with('error', 'فشل فتح ملف النسخة الاحتياطية');
            }

            // استعادة قاعدة البيانات
            $sqlFile = $extractPath . '/database.sql';
            if (file_exists($sqlFile)) {
                $sql = file_get_contents($sqlFile);

                // تعطيل فحص المفاتيح الأجنبية مؤقتاً
                DB::statement('SET FOREIGN_KEY_CHECKS=0');

                // تقسيم الاستعلامات بطريقة ذكية تحترم النصوص المحاطة بعلامات اقتباس
                $statements = $this->splitSqlStatements($sql);

                $successCount = 0;
                $failCount = 0;
                foreach ($statements as $statement) {
                    try {
                        DB::statement($statement);
                        $successCount++;
                    }
                    catch (\Exception $e) {
                        $failCount++;
                        Log::warning("SQL Statement failed during restore: " . $e->getMessage());
                    }
                }

                Log::info("Restore SQL execution: {$successCount} succeeded, {$failCount} failed");

                // إعادة تفعيل فحص المفاتيح الأجنبية
                DB::statement('SET FOREIGN_KEY_CHECKS=1');
            }

            // استعادة المرفقات
            $attachmentsSource = $extractPath . '/attachments';
            $attachmentsTarget = storage_path('app/private/personnel_records');

            if (file_exists($attachmentsSource)) {
                // حذف المرفقات القديمة
                if (file_exists($attachmentsTarget)) {
                    $this->deleteDirectory($attachmentsTarget);
                }

                // نسخ المرفقات الجديدة
                $this->copyDirectory($attachmentsSource, $attachmentsTarget);
            }

            // حذف المجلد المؤقت
            $this->deleteDirectory($extractPath);

            Log::info("Backup restored successfully: {$backup['file_name']}");
            return back()->with('success', 'تم استعادة النسخة الاحتياطية بنجاح');

        }
        catch (\Exception $e) {
            Log::error("Restore failed: " . $e->getMessage());
            return back()->with('error', 'فشل استعادة النسخة الاحتياطية: ' . $e->getMessage());
        }
    }

    /**
     * تقسيم SQL إلى استعلامات مع احترام النصوص المحاطة بعلامات اقتباس
     * هذا يحل مشكلة الفاصلة المنقوطة داخل بيانات JSON أو النصوص
     */
    private function splitSqlStatements(string $sql): array
    {
        $statements = [];
        $current = '';
        $length = strlen($sql);
        $inSingleQuote = false;
        $inDoubleQuote = false;
        $i = 0;

        while ($i < $length) {
            $char = $sql[$i];

            // Handle escape sequences (backslash)
            if (($inSingleQuote || $inDoubleQuote) && $char === '\\') {
                $current .= $char;
                $i++;
                if ($i < $length) {
                    $current .= $sql[$i];
                }
                $i++;
                continue;
            }

            // Toggle single quote context
            if ($char === "'" && !$inDoubleQuote) {
                $inSingleQuote = !$inSingleQuote;
                $current .= $char;
                $i++;
                continue;
            }

            // Toggle double quote context
            if ($char === '"' && !$inSingleQuote) {
                $inDoubleQuote = !$inDoubleQuote;
                $current .= $char;
                $i++;
                continue;
            }

            // Skip single-line comments (-- ) only when NOT inside quotes
            if (!$inSingleQuote && !$inDoubleQuote && $char === '-' && ($i + 1 < $length) && $sql[$i + 1] === '-') {
                // Skip until end of line
                while ($i < $length && $sql[$i] !== "\n") {
                    $i++;
                }
                $i++; // skip the newline
                continue;
            }

            // Semicolon outside of quotes = end of statement
            if ($char === ';' && !$inSingleQuote && !$inDoubleQuote) {
                $trimmed = trim($current);
                if (!empty($trimmed)) {
                    $statements[] = $trimmed;
                }
                $current = '';
                $i++;
                continue;
            }

            $current .= $char;
            $i++;
        }

        // Add last statement if any
        $trimmed = trim($current);
        if (!empty($trimmed)) {
            $statements[] = $trimmed;
        }

        return $statements;
    }

    /**
     * حذف مجلد بالكامل
     */
    private function deleteDirectory($dir)
    {
        if (!file_exists($dir)) {
            return;
        }

        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($dir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST
            );

        foreach ($files as $fileinfo) {
            $todo = ($fileinfo->isDir() ? 'rmdir' : 'unlink');
            $todo($fileinfo->getRealPath());
        }

        rmdir($dir);
    }

    /**
     * نسخ مجلد بالكامل
     */
    private function copyDirectory($src, $dst)
    {
        if (!file_exists($dst)) {
            mkdir($dst, 0755, true);
        }

        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($src, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
            );

        foreach ($files as $file) {
            $targetPath = $dst . DIRECTORY_SEPARATOR . substr($file->getRealPath(), strlen($src) + 1);

            if ($file->isDir()) {
                if (!file_exists($targetPath)) {
                    mkdir($targetPath, 0755, true);
                }
            }
            else {
                copy($file->getRealPath(), $targetPath);
            }
        }
    }

    public function destroy($id)
    {
        $backups = $this->getBackupsList();
        $backup = collect($backups)->firstWhere('id', $id);

        if ($backup && file_exists(storage_path('app/backups/' . $backup['file_name']))) {
            unlink(storage_path('app/backups/' . $backup['file_name']));
            return back()->with('success', 'تم حذف النسخة الاحتياطية بنجاح');
        }

        return back()->with('error', 'الملف غير موجود');
    }

    public function clearAllData()
    {
        try {
            DB::beginTransaction();
            
            // Disable foreign key checks
            DB::statement('SET FOREIGN_KEY_CHECKS=0');

            // Tables to clear (in order to avoid most constraint issues)
            $tables = [
                'ledger_entry_values',
                'ledger_entries',
                'personnel_record_attachments',
                'personnel_records',
                'team_personnel',
                'teams',
                'rests',
                'absences',
                'hospitals',
                'prisons',
                'daily_statistics',
                'course_types',
                'personnel',
                'sub_departments',
                'departments',
                'activity_log',
                'notifications',
                'reminders'
            ];

            foreach ($tables as $table) {
                if (DB::getSchemaBuilder()->hasTable($table)) {
                    DB::table($table)->truncate();
                }
            }

            // Re-enable foreign key checks
            DB::statement('SET FOREIGN_KEY_CHECKS=1');
            
            DB::commit();

            // Clear attachments files
            $attachmentsPath = storage_path('app/private/personnel_records');
            if (file_exists($attachmentsPath)) {
                $this->deleteDirectory($attachmentsPath);
                mkdir($attachmentsPath, 0755, true);
            }

            Log::warning("System Data Wipe: All personnel, departments, and ledger data have been cleared by user ID: " . auth()->id());
            
            return back()->with('success', 'تم مسح جميع البيانات من النظام بنجاح');

        } catch (\Exception $e) {
            DB::rollBack();
            DB::statement('SET FOREIGN_KEY_CHECKS=1');
            Log::error("Data Wipe Failed: " . $e->getMessage());
            return back()->with('error', 'فشل مسح البيانات: ' . $e->getMessage());
        }
    }

    private function getBackupsList()
    {
        $directory = storage_path('app/backups');
        if (!file_exists($directory)) {
            return [];
        }

        $files = scandir($directory, SCANDIR_SORT_DESCENDING);
        $backups = [];

        foreach ($files as $file) {
            if (str_ends_with($file, '.zip')) {
                $filePath = $directory . '/' . $file;

                // Parse timestamp from filename (format: backup-[auto-]YYYY-MM-DD-HH-ii-ss.zip)
                preg_match('/(\d{4}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2})/', $file, $matches);

                if (!empty($matches[1])) {
                    // Parse the timestamp and set to Cairo timezone
                    $date = Carbon::createFromFormat('Y-m-d-H-i-s', $matches[1]);
                }
                else {
                    // Fallback to file modification time if filename parsing fails
                    $stats = stat($filePath);
                    $date = Carbon::createFromTimestamp($stats['mtime']);
                }

                $backups[] = [
                    'id' => md5($file),
                    'name' => (str_contains($file, '-auto-') ? 'نسخة تلقائية شاملة ' : 'نسخة يدوية شاملة ') . ($date->format('Y-m-d h:i A')),
                    'file_name' => $file,
                    'date' => $date->format('Y-m-d'),
                    'time' => $date->format('h:i A'),
                    'size' => number_format(filesize($filePath) / 1048576, 2) . ' MB',
                    'type' => str_contains($file, '-auto-') ? 'auto' : 'manual',
                    'status' => 'completed',
                    'recordsCount' => 0,
                ];
            }
        }

        return $backups;
    }
}
