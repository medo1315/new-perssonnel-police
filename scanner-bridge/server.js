const http = require('http');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const bridgeVersion = '1.1.0';
const port = Number(process.env.SCANNER_BRIDGE_PORT || 3500);
const tempRoot = path.join(os.tmpdir(), 'scanner-bridge');
const logPath = path.join(tempRoot, 'scanner-bridge.log');
let lastScanError = null;

fs.mkdirSync(tempRoot, { recursive: true });

const sendJson = (res, statusCode, payload) => {
    const body = JSON.stringify(payload);

    res.writeHead(statusCode, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(body),
    });

    res.end(body);
};

const cleanupFiles = (...files) => {
    files.forEach((file) => {
        try {
            if (file && fs.existsSync(file)) {
                fs.unlinkSync(file);
            }
        } catch (error) {
            console.error('Cleanup error:', error);
        }
    });
};

const writeLog = (event, payload = {}) => {
    const entry = {
        time: new Date().toISOString(),
        event,
        ...payload,
    };

    try {
        fs.appendFileSync(logPath, `${JSON.stringify(entry)}\n`, 'utf8');
    } catch (error) {
        console.error('Log write error:', error);
    }
};

const extractPowerShellError = (stdout, stderr, error) => {
    const errorMatch = stdout.match(/ERROR:\s*([\s\S]*)/);
    const rawMessage = errorMatch?.[1] || stderr || error?.message || 'فشلت عملية المسح';

    return rawMessage
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
        .join(' ');
};

const normalizeScanError = (rawMessage) => {
    const message = rawMessage || 'فشلت عملية المسح';
    const lower = message.toLowerCase();

    if (lower.includes('no wia devices') || lower.includes('no scanner') || lower.includes('0x80210015')) {
        return {
            code: 'NO_WIA_DEVICES',
            message: 'لم يتم العثور على ماسح ضوئي WIA. تأكد من توصيل الجهاز وتعريفه من Windows.',
            technicalMessage: message,
        };
    }

    if (lower.includes('cancel') || lower.includes('0x80210064')) {
        return {
            code: 'SCAN_CANCELLED',
            message: 'تم إلغاء عملية المسح من نافذة الماسح الضوئي.',
            technicalMessage: message,
        };
    }

    if (lower.includes('busy') || lower.includes('not ready') || lower.includes('0x80210006')) {
        return {
            code: 'SCANNER_NOT_READY',
            message: 'الماسح الضوئي غير جاهز أو مشغول. تأكد من تشغيله ثم حاول مرة أخرى.',
            technicalMessage: message,
        };
    }

    return {
        code: 'SCAN_FAILED',
        message,
        technicalMessage: message,
    };
};

const buildScanScript = (tempFile) => {
    const escapedTempFile = tempFile.replace(/\\/g, '\\\\');

    return `
try {
    $deviceManager = New-Object -ComObject WIA.DeviceManager
    $devices = $deviceManager.DeviceInfos

    if ($devices.Count -eq 0) {
        Write-Output "ERROR: No WIA devices found."
        exit 1
    }

    $commonDialog = New-Object -ComObject WIA.CommonDialog
    Write-Output "Opening Scanner UI..."

    # ShowAcquireImage(1=Scanner, 1=ColorIntent, 0=MaximizeQuality, FormatID, $true=AlwaysSelectDevice, $true=UseCommonUI, $true=CancelError)
    $image = $commonDialog.ShowAcquireImage(1, 1, 0, "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}", $true, $true, $true)

    if ($null -ne $image) {
        $imageProcess = New-Object -ComObject WIA.ImageProcess
        $imageProcess.Filters.Add($imageProcess.FilterInfos.Item("Convert").FilterID)
        $imageProcess.Filters.Item(1).Properties.Item("FormatID").Value = "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}"
        $imageProcess.Filters.Item(1).Properties.Item("Quality").Value = 60

        $jpegImage = $imageProcess.Apply($image)

        if (Test-Path "${escapedTempFile}") { Remove-Item "${escapedTempFile}" -Force }
        $jpegImage.SaveFile("${escapedTempFile}")
        Write-Output "SUCCESS: Saved to ${escapedTempFile}"
    } else {
        Write-Output "ERROR: No image acquired."
        exit 1
    }
} catch {
    $msg = $_.Exception.Message
    Write-Output "ERROR: $msg"
    exit 1
}
`;
};

const handleScan = (_req, res) => {
    const requestId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const tempFile = path.join(tempRoot, `scan_${requestId}.jpg`);
    const scriptPath = path.join(tempRoot, `scan_${requestId}.ps1`);

    try {
        fs.writeFileSync(scriptPath, buildScanScript(tempFile), 'utf8');
    } catch (error) {
        const normalizedError = normalizeScanError(error.message);
        lastScanError = {
            ...normalizedError,
            requestId,
            logPath,
        };
        writeLog('scan_script_write_failed', lastScanError);

        return sendJson(res, 500, {
            success: false,
            error: 'فشلت عملية المسح',
            ...lastScanError,
        });
    }

    console.log(`Starting scan request. Temp file: ${tempFile}`);
    writeLog('scan_started', { requestId, tempFile, scriptPath });

    execFile(
        'powershell.exe',
        ['-NoProfile', '-Sta', '-ExecutionPolicy', 'Bypass', '-File', scriptPath],
        { windowsHide: false },
        (error, stdout, stderr) => {
            console.log('POWERSHELL STDOUT:', stdout);
            if (stderr) console.error('POWERSHELL STDERR:', stderr);

            if (fs.existsSync(tempFile)) {
                const bitmap = fs.readFileSync(tempFile);
                const base64 = Buffer.from(bitmap).toString('base64');
                cleanupFiles(tempFile, scriptPath);

                return sendJson(res, 200, {
                    success: true,
                    image: `data:image/jpeg;base64,${base64}`,
                });
            }

            cleanupFiles(tempFile, scriptPath);

            if (error || stdout.includes('ERROR:')) {
                const normalizedError = normalizeScanError(extractPowerShellError(stdout, stderr, error));
                lastScanError = {
                    ...normalizedError,
                    requestId,
                    stdout,
                    stderr,
                    exitCode: error?.code ?? null,
                    logPath,
                };
                writeLog('scan_failed', lastScanError);

                return sendJson(res, 200, {
                    success: false,
                    error: 'فشلت عملية المسح',
                    ...lastScanError,
                });
            }

            const normalizedError = normalizeScanError('Scan completed but file not found');
            lastScanError = {
                ...normalizedError,
                requestId,
                stdout,
                stderr,
                logPath,
            };
            writeLog('scan_file_missing', lastScanError);

            return sendJson(res, 200, {
                success: false,
                error: 'Scan completed but file not found',
                ...lastScanError,
            });
        },
    );
};

const server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || `localhost:${port}`}`);

    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
        });
        res.end();
        return;
    }

    if (req.method === 'GET' && url.pathname === '/status') {
        sendJson(res, 200, {
            status: 'online',
            message: 'Scanner Bridge is running',
            version: bridgeVersion,
        });
        return;
    }

    if (req.method === 'GET' && url.pathname === '/last-error') {
        sendJson(res, 200, { success: true, lastError: lastScanError, logPath });
        return;
    }

    if (req.method === 'GET' && url.pathname === '/scan') {
        handleScan(req, res);
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.log(`Scanner Bridge is already running on http://localhost:${port}`);
        process.exit(0);
    }

    console.error('Scanner Bridge failed to start:', error);
    process.exit(1);
});

server.listen(port, () => {
    console.log(`
==================================================
   Scanner Bridge is running on http://localhost:${port}
==================================================
Keep this app running to use the hardware scanner.
    `);
});

module.exports = server;
