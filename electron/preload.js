const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // Add any specific API you want to expose to the renderer here
    // Example: sendNotification: (title, body) => ipcRenderer.send('notify', { title, body })
    platform: process.platform
});
