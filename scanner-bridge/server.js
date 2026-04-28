const http = require('http');
const { execFile } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const bridgeVersion = '1.1.2';
const host = process.env.SCANNER_BRIDGE_HOST || '127.0.0.1';
const port = Number(process.env.SCANNER_BRIDGE_PORT || 3500);
const tempRoot = path.join(os.tmpdir(), 'scanner-bridge');
const logPath = path.join(tempRoot, 'scanner-bridge.log');
let lastScanError = null;
let lastBridgeError = null;

const toPlainError = (error) => {
    if (!error) {
        return null;
    }

    return {
        name: error.name || 'Error',
        message: error.message || String(error),
        code: error.code || null,
        stack: error.stack || null,
    };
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

const setBridgeError = (event, error, extra = {}) => {
    lastBridgeError = {
        time: new Date().toISOString(),
        event,
        ...extra,
        error: toPlainError(error),
        logPath,
    };

    writeLog(event, lastBridgeError);
    return lastBridgeError;
};

try {
    fs.mkdirSync(tempRoot, { recursive: true });
    writeLog('temp_root_ready', { tempRoot });
} catch (error) {
    setBridgeError('temp_root_failed', error, { tempRoot });
}

const sendJson = (res, statusCode, payload) => {
    try {
        const body = JSON.stringify(payload);

        res.writeHead(statusCode, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Length': Buffer.byteLength(body),
        });

        res.end(body);
    } catch (error) {
        setBridgeError('send_json_failed', error, { statusCode });
        try {
            if (!res.headersSent) {
                res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
            }
            res.end(JSON.stringify({ success: false, error: 'Failed to send bridge response' }));
        } catch (sendError) {
            setBridgeError('send_json_fallback_failed', sendError);
        }
    }
};

const cleanupFiles = (...files) => {
    files.forEach((file) => {
        try {
            if (file && fs.existsSync(file)) {
                fs.unlinkSync(file);
            }
        } catch (error) {
            setBridgeError('cleanup_failed', error, { file });
        }
    });
};

const readLogTail = () => {
    try {
        if (!fs.existsSync(logPath)) {
            return '';
        }

        const maxBytes = 30000;
        const stat = fs.statSync(logPath);
        const start = Math.max(0, stat.size - maxBytes);
        const buffer = Buffer.alloc(stat.size - start);
        const fd = fs.openSync(logPath, 'r');

        try {
            fs.readSync(fd, buffer, 0, buffer.length, start);
        } finally {
            fs.closeSync(fd);
        }

        return buffer.toString('utf8');
    } catch (error) {
        setBridgeError('read_log_failed', error, { logPath });
        return '';
    }
};

const extractPowerShellError = (stdout, stderr, error) => {
    try {
        const errorMatch = stdout.match(/ERROR:\s*([\s\S]*)/);
        const rawMessage = errorMatch?.[1] || stderr || error?.message || 'فشلت عملية المسح';

        return rawMessage
            .split(/\r?\n/)
            .map(line => line.trim())
            .filter(Boolean)
            .join(' ');
    } catch (extractError) {
        setBridgeError('extract_powershell_error_failed', extractError);
        return error?.message || 'فشلت عملية المسح';
    }
};

const normalizeScanError = (rawMessage) => {
    try {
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

        if (lower.includes('powershell') && lower.includes('not recognized')) {
            return {
                code: 'POWERSHELL_NOT_FOUND',
                message: 'تعذر تشغيل PowerShell على جهاز العميل.',
                technicalMessage: message,
            };
        }

        return {
            code: 'SCAN_FAILED',
            message,
            technicalMessage: message,
        };
    } catch (error) {
        setBridgeError('normalize_scan_error_failed', error, { rawMessage });
        return {
            code: 'SCAN_FAILED',
            message: rawMessage || 'فشلت عملية المسح',
            technicalMessage: rawMessage || 'فشلت عملية المسح',
        };
    }
};

const buildScanScript = (tempFile) => {
    const escapedTempFile = tempFile.replace(/\\/g, '\\\\');

    return `
try {
    Write-Output "STEP: Create WIA device manager"
    $deviceManager = New-Object -ComObject WIA.DeviceManager
    $devices = $deviceManager.DeviceInfos

    Write-Output "STEP: Count WIA devices"
    if ($devices.Count -eq 0) {
        Write-Output "ERROR: No WIA devices found."
        exit 1
    }

    Write-Output "STEP: Open scanner dialog"
    $commonDialog = New-Object -ComObject WIA.CommonDialog

    # ShowAcquireImage(1=Scanner, 1=ColorIntent, 0=MaximizeQuality, FormatID, $true=AlwaysSelectDevice, $true=UseCommonUI, $true=CancelError)
    $image = $commonDialog.ShowAcquireImage(1, 1, 0, "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}", $true, $true, $true)

    Write-Output "STEP: Validate acquired image"
    if ($null -eq $image) {
        Write-Output "ERROR: No image acquired."
        exit 1
    }

    Write-Output "STEP: Convert image to JPEG"
    $imageProcess = New-Object -ComObject WIA.ImageProcess
    $imageProcess.Filters.Add($imageProcess.FilterInfos.Item("Convert").FilterID)
    $imageProcess.Filters.Item(1).Properties.Item("FormatID").Value = "{B96B3CAF-0728-11D3-9D7B-0000F81EF32E}"
    $imageProcess.Filters.Item(1).Properties.Item("Quality").Value = 60

    $jpegImage = $imageProcess.Apply($image)

    Write-Output "STEP: Save image file"
    if (Test-Path "${escapedTempFile}") { Remove-Item "${escapedTempFile}" -Force }
    $jpegImage.SaveFile("${escapedTempFile}")
    Write-Output "SUCCESS: Saved to ${escapedTempFile}"
} catch {
    $msg = $_.Exception.Message
    $type = $_.Exception.GetType().FullName
    $line = $_.InvocationInfo.ScriptLineNumber
    Write-Output "ERROR: [$type] line $line - $msg"
    exit 1
}
`;
};

const setScanError = (event, requestId, rawMessage, extra = {}) => {
    const normalizedError = normalizeScanError(rawMessage);

    lastScanError = {
        time: new Date().toISOString(),
        ...normalizedError,
        event,
        requestId,
        logPath,
        ...extra,
    };

    writeLog(event, lastScanError);
    return lastScanError;
};

const handleScan = (_req, res) => {
    const requestId = `${Date.now()}_${Math.random().toString(16).slice(2)}`;
    const tempFile = path.join(tempRoot, `scan_${requestId}.jpg`);
    const scriptPath = path.join(tempRoot, `scan_${requestId}.ps1`);

    try {
        writeLog('scan_request_received', { requestId, tempFile, scriptPath });

        try {
            fs.writeFileSync(scriptPath, buildScanScript(tempFile), 'utf8');
            writeLog('scan_script_written', { requestId, scriptPath });
        } catch (error) {
            const scanError = setScanError('scan_script_write_failed', requestId, error.message, {
                error: toPlainError(error),
            });

            return sendJson(res, 500, {
                success: false,
                error: 'فشلت عملية المسح',
                ...scanError,
            });
        }

        try {
            execFile(
                'powershell.exe',
                ['-NoProfile', '-Sta', '-ExecutionPolicy', 'Bypass', '-File', scriptPath],
                { windowsHide: false },
                (error, stdout = '', stderr = '') => {
                    try {
                        writeLog('scan_powershell_finished', {
                            requestId,
                            exitCode: error?.code ?? null,
                            stdout,
                            stderr,
                        });

                        if (fs.existsSync(tempFile)) {
                            try {
                                const bitmap = fs.readFileSync(tempFile);
                                const base64 = Buffer.from(bitmap).toString('base64');
                                cleanupFiles(tempFile, scriptPath);
                                writeLog('scan_success', { requestId, bytes: bitmap.length });

                                return sendJson(res, 200, {
                                    success: true,
                                    image: `data:image/jpeg;base64,${base64}`,
                                });
                            } catch (fileError) {
                                cleanupFiles(tempFile, scriptPath);
                                const scanError = setScanError('scan_file_read_failed', requestId, fileError.message, {
                                    error: toPlainError(fileError),
                                    stdout,
                                    stderr,
                                });

                                return sendJson(res, 500, {
                                    success: false,
                                    error: 'فشلت قراءة صورة المسح',
                                    ...scanError,
                                });
                            }
                        }

                        cleanupFiles(tempFile, scriptPath);

                        if (error || stdout.includes('ERROR:')) {
                            const scanError = setScanError(
                                'scan_failed',
                                requestId,
                                extractPowerShellError(stdout, stderr, error),
                                {
                                    stdout,
                                    stderr,
                                    exitCode: error?.code ?? null,
                                    error: toPlainError(error),
                                },
                            );

                            return sendJson(res, 200, {
                                success: false,
                                error: 'فشلت عملية المسح',
                                ...scanError,
                            });
                        }

                        const scanError = setScanError('scan_file_missing', requestId, 'Scan completed but file not found', {
                            stdout,
                            stderr,
                        });

                        return sendJson(res, 200, {
                            success: false,
                            error: 'Scan completed but file not found',
                            ...scanError,
                        });
                    } catch (callbackError) {
                        cleanupFiles(tempFile, scriptPath);
                        const scanError = setScanError('scan_callback_failed', requestId, callbackError.message, {
                            error: toPlainError(callbackError),
                            stdout,
                            stderr,
                        });

                        return sendJson(res, 500, {
                            success: false,
                            error: 'حدث خطأ داخلي أثناء المسح',
                            ...scanError,
                        });
                    }
                },
            );
        } catch (spawnError) {
            cleanupFiles(tempFile, scriptPath);
            const scanError = setScanError('scan_process_spawn_failed', requestId, spawnError.message, {
                error: toPlainError(spawnError),
            });

            return sendJson(res, 500, {
                success: false,
                error: 'تعذر تشغيل عملية المسح',
                ...scanError,
            });
        }
    } catch (error) {
        cleanupFiles(tempFile, scriptPath);
        const scanError = setScanError('scan_unhandled_failed', requestId, error.message, {
            error: toPlainError(error),
        });

        return sendJson(res, 500, {
            success: false,
            error: 'حدث خطأ غير متوقع أثناء المسح',
            ...scanError,
        });
    }
};

const handleRequest = (req, res) => {
    try {
        const url = new URL(req.url || '/', `http://${req.headers.host || `${host}:${port}`}`);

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
                success: true,
                status: 'online',
                message: 'Scanner Bridge is running',
                version: bridgeVersion,
                host,
                port,
                pid: process.pid,
                uptimeSeconds: Math.round(process.uptime()),
                logPath,
                lastScanError,
                lastBridgeError,
            });
            return;
        }

        if (req.method === 'GET' && url.pathname === '/last-error') {
            sendJson(res, 200, {
                success: true,
                lastError: lastScanError || lastBridgeError,
                lastScanError,
                lastBridgeError,
                logPath,
            });
            return;
        }

        if (req.method === 'GET' && url.pathname === '/log') {
            sendJson(res, 200, {
                success: true,
                logPath,
                log: readLogTail(),
            });
            return;
        }

        if (req.method === 'GET' && url.pathname === '/scan') {
            handleScan(req, res);
            return;
        }

        sendJson(res, 404, { success: false, error: 'Not found' });
    } catch (error) {
        const bridgeError = setBridgeError('request_failed', error, {
            method: req.method,
            url: req.url,
        });

        sendJson(res, 500, {
            success: false,
            error: 'Scanner Bridge request failed',
            ...bridgeError,
        });
    }
};

const server = http.createServer((req, res) => {
    handleRequest(req, res);
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        setBridgeError('bridge_port_in_use', error, { host, port });
        console.log(`Scanner Bridge is already running on http://${host}:${port}`);
        process.exit(0);
    }

    setBridgeError('bridge_start_failed', error, { host, port });
    console.error('Scanner Bridge failed to start:', error);
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    setBridgeError('uncaught_exception', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason) => {
    setBridgeError('unhandled_rejection', reason instanceof Error ? reason : new Error(String(reason)));
});

try {
    server.listen(port, host, () => {
        writeLog('bridge_started', { host, port, version: bridgeVersion, logPath, pid: process.pid });
        console.log(`
==================================================
   Scanner Bridge is running on http://${host}:${port}
==================================================
Keep this app running to use the hardware scanner.
    `);
    });
} catch (error) {
    setBridgeError('bridge_listen_failed', error, { host, port });
    throw error;
}

module.exports = server;
