const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { spawn, exec } = require('child_process');
const fs = require('fs');
const http = require('http');

let mainWindow;
let phpServer;
let scheduler;

function checkServerReady(url, callback) {
    const request = http.get(url, (res) => {
        if (res.statusCode === 200) {
            callback(true);
        } else {
            callback(false);
        }
    }).on('error', () => {
        callback(false);
    });
    request.end();
}

function startBackend() {
    const isDev = !app.isPackaged;
    const projectRoot = isDev
        ? process.cwd()
        : path.join(process.resourcesPath, 'app');

    let foundRoot = null;

    // Fallback if artisan not found in Expected prod path
    if (!isDev && !fs.existsSync(path.join(projectRoot, 'artisan'))) {
        console.log("Artisan not in standard path, searching...");
        let currentDir = path.dirname(app.getPath('exe'));
        for (let i = 0; i < 4; i++) {
            if (fs.existsSync(path.join(currentDir, 'artisan'))) {
                foundRoot = currentDir;
                break;
            }
            if (fs.existsSync(path.join(currentDir, 'resources', 'app', 'artisan'))) {
                foundRoot = path.join(currentDir, 'resources', 'app');
                break;
            }
            currentDir = path.resolve(currentDir, '..');
        }
    }

    const finalProjectRoot = foundRoot || projectRoot;
    const artisanPath = path.join(finalProjectRoot, 'artisan');

    const getPhpPath = () => {
        const wampPaths = [
            'C:\\wamp64\\bin\\php',
            'C:\\wamp\\bin\\php',
            path.join(process.env.ProgramFiles, 'php'),
        ];

        for (const wampPhpDir of wampPaths) {
            if (fs.existsSync(wampPhpDir)) {
                try {
                    const versions = fs.readdirSync(wampPhpDir)
                        .filter(dir => dir.toLowerCase().startsWith('php'))
                        .sort((a, b) => b.localeCompare(a)); // Get latest version

                    if (versions.length > 0) {
                        const exePath = path.join(wampPhpDir, versions[0], 'php.exe');
                        if (fs.existsSync(exePath)) return exePath;
                    }
                } catch (e) { }
            }
        }
        return 'php'; // Fallback
    };

    const phpExe = getPhpPath();
    console.log("Using PHP executable:", phpExe);
    console.log("Project root:", finalProjectRoot);

    // 1. Start PHP Server
    if (fs.existsSync(artisanPath)) {
        console.log("Starting PHP server...");

        // Attempt to start MySQL if WAMP is present (requires admin but worth trying)
        if (phpExe.includes('wamp')) {
            exec('net start wampmysqld64', (err) => {
                if (err) console.log("Note: Could not auto-start MySQL service. Make sure WAMP is running.");
            });
        }

        phpServer = spawn(phpExe, ['artisan', 'serve', '--port=8000', '--host=127.0.0.1'], {
            cwd: finalProjectRoot,
            shell: true,
            windowsHide: true,
            stdio: 'pipe'
        });

        phpServer.stdout.on('data', (data) => console.log(`PHP: ${data}`));
        phpServer.stderr.on('data', (data) => {
            console.error(`PHP Error: ${data}`);
            if (mainWindow) {
                // If there's a crash, show devtools to see what happened
                mainWindow.webContents.openDevTools();
            }
        });

        // 2. Start Scheduler
        console.log("Starting Scheduler...");
        scheduler = spawn(phpExe, ['artisan', 'schedule:work'], {
            cwd: finalProjectRoot,
            shell: true,
            windowsHide: true,
            stdio: 'ignore'
        });

        scheduler.on('error', (err) => {
            console.error('Failed to start Scheduler:', err);
        });
    } else {
        console.error("Artisan file not found at:", artisanPath);
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        title: 'شئون الأفراد',
        icon: path.join(__dirname, '../build/icon.ico'),
        show: false,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
        },
    });

    // Handle Popups
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith('http://localhost') || url.startsWith('http://127.0.0.1')) {
            return {
                action: 'allow',
                overrideBrowserWindowOptions: {
                    frame: true,
                    title: 'شئون الأفراد - نافذة فرعية',
                    autoHideMenuBar: true,
                    webPreferences: {
                        nodeIntegration: false,
                        contextIsolation: true,
                    }
                }
            };
        }
        shell.openExternal(url);
        return { action: 'deny' };
    });

    let loaded = false;
    const startUrl = 'http://127.0.0.1:8000';

    const pollServer = (attempts = 0) => {
        checkServerReady(startUrl, (ready) => {
            if (ready) {
                console.log("Server is ready, loading URL...");
                mainWindow.loadURL(startUrl);
                loaded = true;
                mainWindow.once('ready-to-show', () => {
                    mainWindow.show();
                    mainWindow.maximize();
                });
            } else {
                if (attempts > 30 && !loaded) { // Extended wait time
                    console.log("Server taking too long, loading anyway...");
                    mainWindow.loadURL(startUrl);
                    mainWindow.show();
                    mainWindow.maximize();
                    loaded = true;
                } else if (!loaded) {
                    setTimeout(() => pollServer(attempts + 1), 1000);
                }
            }
        });
    };

    pollServer();
}

app.whenReady().then(() => {
    startBackend();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('will-quit', () => {
    // Kill PHP processes on exit
    if (phpServer) {
        try {
            spawn("taskkill", ["/pid", phpServer.pid, '/f', '/t'], { windowsHide: true });
        } catch (e) { }
    }
    if (scheduler) {
        try {
            spawn("taskkill", ["/pid", scheduler.pid, '/f', '/t'], { windowsHide: true });
        } catch (e) { }
    }

    // Attempt to kill any lingering php.exe started by this app (optional safeguard)
    exec('taskkill /IM php.exe /F', (err) => {
        // Ignore errors if no process found
    });
});
