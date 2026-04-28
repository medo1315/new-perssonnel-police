<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ScannerController extends Controller
{
    private const BRIDGE_PROTOCOL_URL = 'scanner-bridge://start';

    public function startBridge()
    {
        try {
            $exeCandidates = [
                base_path('scanner-bridge/dist/win-unpacked/Scanner Bridge.exe'),
            ];

            foreach ($exeCandidates as $exePath) {
                if (file_exists($exePath)) {
                    $command = 'start "" /B "' . $exePath . '" > NUL 2>&1';
                    exec($command);

                    return response()->json([
                        'success' => true,
                        'message' => 'جاري تشغيل محرك الماسح الضوئي...',
                        'protocol_url' => self::BRIDGE_PROTOCOL_URL,
                        'download_url' => route('scanner.bridge.download'),
                    ]);
                }
            }

            $bridgePath = base_path('scanner-bridge/start-hidden.vbs');
            if (!file_exists($bridgePath)) {
                return response()->json([
                    'success' => false,
                    'message' => 'ملف الجسر غير موجود. قم ببناء scanner-bridge.exe أو أعد ملف التشغيل: ' . $bridgePath
                ], 404);
            }

            // Development fallback: run the bridge through Node if the executable has not been built yet.
            $command = 'start "" /B wscript.exe "' . $bridgePath . '" > NUL 2>&1';
            exec($command);

            return response()->json([
                'success' => true,
                'message' => 'جاري تشغيل الجسر...',
                'protocol_url' => self::BRIDGE_PROTOCOL_URL,
                'download_url' => route('scanner.bridge.download'),
            ]);
        } catch (\Exception $e) {
            Log::error('Scanner Bridge Start Error: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'حدث خطأ: ' . $e->getMessage()
            ], 500);
        }
    }

    public function downloadBridge()
    {
        $installerPath = base_path('scanner-bridge/dist/scanner-bridge-setup.exe');

        if (!file_exists($installerPath)) {
            return response()->json([
                'success' => false,
                'message' => 'ملف تثبيت محرك الماسح غير موجود. قم بتشغيل: npm run scanner:build-exe'
            ], 404);
        }

        return response()->download($installerPath, 'scanner-bridge-setup.exe');
    }
}
