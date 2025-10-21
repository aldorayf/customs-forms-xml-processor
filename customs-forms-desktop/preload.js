const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // File operations
    showFileDialog: () => ipcRenderer.invoke('show-file-dialog'),
    importFiles: (filePaths) => ipcRenderer.invoke('import-files', filePaths),

    // Database operations
    searchEntry: (searchTerm) => ipcRenderer.invoke('search-entry', searchTerm),
    getStats: () => ipcRenderer.invoke('get-stats'),
    listEntries: (limit, offset) => ipcRenderer.invoke('list-entries', limit, offset),
    clearDatabase: () => ipcRenderer.invoke('clear-database'),

    // PDF operations
    fillForm7501PDF: (xmlContent, outputFileName) => ipcRenderer.invoke('fill-form-7501-pdf', xmlContent, outputFileName),
    fillForm3461PDF: (xmlContent, outputFileName) => ipcRenderer.invoke('fill-form-3461-pdf', xmlContent, outputFileName),
    fillForm3520_1PDF: (xmlContent, outputFileName) => ipcRenderer.invoke('fill-form-3520-1-pdf', xmlContent, outputFileName),
    fillFormHS7PDF: (xmlContent, outputFileName) => ipcRenderer.invoke('fill-form-hs7-pdf', xmlContent, outputFileName),
    openPDF: (filePath) => ipcRenderer.invoke('open-pdf', filePath),

    // Event listeners
    onImportProgress: (callback) => {
        ipcRenderer.on('import-progress', (event, data) => callback(data));
    },
    onDatabaseCleared: (callback) => {
        ipcRenderer.on('database-cleared', () => callback());
    },
    onTriggerImport: (callback) => {
        ipcRenderer.on('trigger-import', () => callback());
    },
    onImportFolder: (callback) => {
        ipcRenderer.on('import-folder', (event, files) => callback(files));
    }
});