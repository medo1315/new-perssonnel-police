const { contextBridge, ipcRenderer } = require('electron');

const invoke = (channel, ...args) => ipcRenderer.invoke(channel, ...args);

contextBridge.exposeInMainWorld('scannerBridge', {
    getInfo: () => invoke('bridge:get-info'),
    getStatus: () => invoke('bridge:get-status'),
    getError: () => invoke('bridge:get-error'),
    getLog: () => invoke('bridge:get-log'),
    copy: (text) => invoke('bridge:copy', text),
    openStatus: () => invoke('bridge:open-status'),
    openLogFolder: () => invoke('bridge:open-log-folder'),
    restart: () => invoke('bridge:restart'),
    quit: () => invoke('bridge:quit'),
});
