const { app, powerSaveBlocker } = require('electron');

let server = null;
let blockerId = null;

app.setAppUserModelId('com.police.scannerbridge');
app.disableHardwareAcceleration();

app.whenReady().then(() => {
    server = require('./server.js');
    blockerId = powerSaveBlocker.start('prevent-app-suspension');
});

app.on('window-all-closed', (event) => {
    event.preventDefault();
});

app.on('before-quit', () => {
    if (blockerId !== null && powerSaveBlocker.isStarted(blockerId)) {
        powerSaveBlocker.stop(blockerId);
    }

    if (server) {
        server.close();
    }
});
