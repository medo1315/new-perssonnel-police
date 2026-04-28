const { app, BrowserWindow, clipboard, ipcMain, powerSaveBlocker, shell } = require('electron');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

let server = null;
let blockerId = null;
let controlWindow = null;
let protocolRegistered = false;
let lastElectronError = null;

const bridgeVersion = '1.1.2';
const host = process.env.SCANNER_BRIDGE_HOST || '127.0.0.1';
const port = Number(process.env.SCANNER_BRIDGE_PORT || 3500);
const baseUrl = `http://${host}:${port}`;
const statusUrl = `${baseUrl}/status`;
const scanUrl = `${baseUrl}/scan`;
const logUrl = `${baseUrl}/log`;
const tempRoot = path.join(os.tmpdir(), 'scanner-bridge');
const logPath = path.join(tempRoot, 'scanner-bridge.log');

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
    try {
        fs.mkdirSync(tempRoot, { recursive: true });
        fs.appendFileSync(logPath, `${JSON.stringify({
            time: new Date().toISOString(),
            event,
            ...payload,
        })}\n`, 'utf8');
    } catch (error) {
        console.error('Log write error:', error);
    }
};

const setElectronError = (event, error, extra = {}) => {
    lastElectronError = {
        time: new Date().toISOString(),
        event,
        ...extra,
        error: toPlainError(error),
        logPath,
    };

    writeLog(event, lastElectronError);
    return lastElectronError;
};

const hasProtocolArg = (argv = process.argv) => {
    try {
        return argv.some(arg => String(arg).startsWith('scanner-bridge://'));
    } catch (error) {
        setElectronError('protocol_arg_check_failed', error, { argv });
        return false;
    }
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
        setElectronError('read_log_failed', error);
        return '';
    }
};

const getJson = (url) => {
    return new Promise((resolve) => {
        try {
            const req = http.get(url, (res) => {
                let body = '';

                res.setEncoding('utf8');
                res.on('data', chunk => {
                    body += chunk;
                });
                res.on('end', () => {
                    try {
                        resolve({
                            ok: res.statusCode >= 200 && res.statusCode < 300,
                            statusCode: res.statusCode,
                            data: body ? JSON.parse(body) : null,
                        });
                    } catch (error) {
                        resolve({
                            ok: false,
                            statusCode: res.statusCode,
                            data: null,
                            error: toPlainError(error),
                            raw: body,
                        });
                    }
                });
            });

            req.setTimeout(2500, () => {
                req.destroy(new Error('Request timed out'));
            });

            req.on('error', (error) => {
                resolve({
                    ok: false,
                    statusCode: null,
                    data: null,
                    error: toPlainError(error),
                });
            });
        } catch (error) {
            resolve({
                ok: false,
                statusCode: null,
                data: null,
                error: toPlainError(error),
            });
        }
    });
};

const registerProtocol = () => {
    try {
        protocolRegistered = process.defaultApp
            ? app.setAsDefaultProtocolClient('scanner-bridge', process.execPath, [path.resolve(process.argv[1])])
            : app.setAsDefaultProtocolClient('scanner-bridge');

        writeLog('protocol_registration_checked', { registered: protocolRegistered });
    } catch (error) {
        protocolRegistered = false;
        setElectronError('protocol_registration_failed', error);
    }
};

const createControlWindow = () => {
    try {
        if (controlWindow) {
            controlWindow.show();
            controlWindow.focus();
            return controlWindow;
        }

        controlWindow = new BrowserWindow({
            width: 760,
            height: 620,
            minWidth: 680,
            minHeight: 520,
            autoHideMenuBar: true,
            title: 'Scanner Bridge Control',
            webPreferences: {
                contextIsolation: true,
                nodeIntegration: false,
                preload: path.join(__dirname, 'preload.cjs'),
            },
        });

        controlWindow.loadFile(path.join(__dirname, 'control.html')).catch((error) => {
            setElectronError('control_window_load_failed', error);
        });

        controlWindow.on('closed', () => {
            controlWindow = null;
        });

        return controlWindow;
    } catch (error) {
        setElectronError('control_window_create_failed', error);
        return null;
    }
};

const registerIpc = () => {
    ipcMain.handle('bridge:get-info', async () => {
        try {
            return {
                success: true,
                version: bridgeVersion,
                host,
                port,
                baseUrl,
                statusUrl,
                scanUrl,
                logUrl,
                logPath,
                pid: process.pid,
                protocolRegistered,
                electronVersion: process.versions.electron,
                nodeVersion: process.versions.node,
                lastElectronError,
            };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_get_info_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:get-status', async () => {
        try {
            const status = await getJson(statusUrl);
            return {
                success: status.ok,
                status,
                lastElectronError,
            };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_get_status_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:get-error', async () => {
        try {
            const result = await getJson(`${baseUrl}/last-error`);
            return {
                success: result.ok,
                result,
                lastElectronError,
            };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_get_error_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:get-log', async () => {
        try {
            return {
                success: true,
                logPath,
                log: readLogTail(),
            };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_get_log_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:copy', async (_event, text) => {
        try {
            clipboard.writeText(String(text || ''));
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_copy_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:open-status', async () => {
        try {
            await shell.openExternal(statusUrl);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_open_status_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:open-log-folder', async () => {
        try {
            if (fs.existsSync(logPath)) {
                shell.showItemInFolder(logPath);
            } else {
                await shell.openPath(tempRoot);
            }

            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_open_log_folder_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:restart', async () => {
        try {
            writeLog('restart_requested');
            app.relaunch();
            app.exit(0);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_restart_failed', error),
            };
        }
    });

    ipcMain.handle('bridge:quit', async () => {
        try {
            writeLog('quit_requested');
            app.quit();
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: setElectronError('ipc_quit_failed', error),
            };
        }
    });
};

try {
    fs.mkdirSync(tempRoot, { recursive: true });
    app.setAppUserModelId('com.police.scannerbridge');
    app.disableHardwareAcceleration();
    registerIpc();
} catch (error) {
    setElectronError('electron_bootstrap_failed', error);
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
    writeLog('second_instance_quit');
    app.quit();
} else {
    app.on('second-instance', (_event, argv) => {
        try {
            writeLog('second_instance_received', { argv });
            createControlWindow();
        } catch (error) {
            setElectronError('second_instance_failed', error, { argv });
        }
    });

    app.whenReady().then(() => {
        try {
            registerProtocol();
            server = require('./server.js');

            try {
                blockerId = powerSaveBlocker.start('prevent-app-suspension');
            } catch (error) {
                setElectronError('power_save_blocker_failed', error);
            }

            writeLog('electron_ready', {
                version: bridgeVersion,
                protocolLaunch: hasProtocolArg(),
                pid: process.pid,
            });

            if (!hasProtocolArg()) {
                createControlWindow();
            }
        } catch (error) {
            setElectronError('electron_start_failed', error);
            createControlWindow();
        }
    }).catch((error) => {
        setElectronError('electron_ready_failed', error);
        createControlWindow();
    });
}

app.on('window-all-closed', (event) => {
    event.preventDefault();
});

app.on('before-quit', () => {
    try {
        if (blockerId !== null && powerSaveBlocker.isStarted(blockerId)) {
            powerSaveBlocker.stop(blockerId);
        }
    } catch (error) {
        setElectronError('power_save_blocker_stop_failed', error);
    }

    try {
        if (server) {
            server.close();
        }
    } catch (error) {
        setElectronError('server_close_failed', error);
    }
});

process.on('uncaughtException', (error) => {
    setElectronError('electron_uncaught_exception', error);
    createControlWindow();
});

process.on('unhandledRejection', (reason) => {
    setElectronError('electron_unhandled_rejection', reason instanceof Error ? reason : new Error(String(reason)));
    createControlWindow();
});
