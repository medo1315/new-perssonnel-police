<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ScannerController extends Controller
{
    public function startBridge()
    {
        try {
            $bridgePath = base_path('scanner-bridge/start-hidden.vbs');
            if (!file_exists($bridgePath)) {
                return response()->json([
                    'success' => false,
                    'message' => 'ملف الجسر غير موجود: ' . $bridgePath
                ], 404);
            }

            // استخدام wscript لتشغيل ملف الـ VBS في الخلفية
            // نستخدم start /B لضمان استمرار العملية بعد انتهاء طلب PHP
            $command = 'start /B wscript.exe "' . $bridgePath . '" > NUL 2>&1';
            exec($command);

            return response()->json([
                'success' => true,
                'message' => 'جاري تشغيل الجسر...'
            ]);
        } catch (\Exception $e) {
            Log::error('Scanner Bridge Start Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ: ' . $e->getMessage()
            ], 500);
        }
    }
}
