const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs').promises;
const Database = require('better-sqlite3');
const xml2js = require('xml2js');

let mainWindow;
let db;

// Initialize SQLite database
function initDatabase() {
    const dbPath = path.join(app.getPath('userData'), 'customs_entries.db');
    console.log('Database path:', dbPath);

    db = new Database(dbPath);

    // Create tables if they don't exist
    db.exec(`
        CREATE TABLE IF NOT EXISTS entries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shipper_ref TEXT UNIQUE,
            entry_num TEXT,
            imp_name TEXT,
            imp_num TEXT,
            ult_cons_name TEXT,
            ult_cons_num TEXT,
            port_entry TEXT,
            entry_date TEXT,
            total_value REAL,
            xml_content TEXT,
            file_name TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_shipper_ref ON entries(shipper_ref);
        CREATE INDEX IF NOT EXISTS idx_entry_num ON entries(entry_num);
        CREATE INDEX IF NOT EXISTS idx_imp_name ON entries(imp_name);

        CREATE TABLE IF NOT EXISTS metadata (
            key TEXT PRIMARY KEY,
            value TEXT
        );
    `);

    // Prepare statements for better performance
    db.prepare('PRAGMA journal_mode = WAL').run();
    db.prepare('PRAGMA synchronous = NORMAL').run();

    console.log('Database initialized');
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'icon.png')
    });

    mainWindow.loadFile('index.html');

    // Create application menu
    const menuTemplate = [
        {
            label: 'File',
            submenu: [
                {
                    label: 'Import XML Files',
                    accelerator: 'Ctrl+O',
                    click: () => mainWindow.webContents.send('trigger-import')
                },
                {
                    label: 'Import Folder',
                    accelerator: 'Ctrl+Shift+O',
                    click: () => importFolder()
                },
                { type: 'separator' },
                {
                    label: 'Clear Database',
                    click: () => clearDatabase()
                },
                { type: 'separator' },
                {
                    label: 'Exit',
                    accelerator: 'Ctrl+Q',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'View',
            submenu: [
                { role: 'reload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { role: 'resetZoom' }
            ]
        },
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'About',
                            message: 'Customs Forms Processor',
                            detail: 'Desktop application for processing large volumes of customs XML files.\n\nVersion: 1.0.0',
                            buttons: ['OK']
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
    initDatabase();
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        if (db) db.close();
        app.quit();
    }
});

// IPC Handlers

// Handle file import
ipcMain.handle('import-files', async (event, filePaths) => {
    let successCount = 0;
    let failedCount = 0;
    let updatedCount = 0;
    const failedFiles = [];

    const insert = db.prepare(`
        INSERT OR REPLACE INTO entries (
            shipper_ref, entry_num, imp_name, imp_num,
            ult_cons_name, ult_cons_num, port_entry, entry_date,
            total_value, xml_content, file_name, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);

    const transaction = db.transaction((files) => {
        for (let i = 0; i < files.length; i++) {
            const filePath = files[i];
            try {
                const fileName = path.basename(filePath);
                event.sender.send('import-progress', {
                    current: i + 1,
                    total: files.length,
                    fileName: fileName
                });

                const xmlContent = require('fs').readFileSync(filePath, 'utf8');

                // Extract ShipperRefNum - check all instances
                let shipperRef = extractShipperRef(xmlContent);

                if (!shipperRef) {
                    failedCount++;
                    failedFiles.push(fileName);
                    continue;
                }

                // Extract other fields
                const entryData = extractEntryData(xmlContent);

                const existing = db.prepare('SELECT id FROM entries WHERE shipper_ref = ?').get(shipperRef);
                if (existing) {
                    updatedCount++;
                }

                insert.run(
                    shipperRef,
                    entryData.entryNum,
                    entryData.impName,
                    entryData.impNum,
                    entryData.ultConsName,
                    entryData.ultConsNum,
                    entryData.portEntry,
                    entryData.entryDate,
                    entryData.totalValue,
                    xmlContent,
                    fileName
                );

                successCount++;
            } catch (error) {
                console.error(`Error processing ${path.basename(filePath)}:`, error);
                failedCount++;
                failedFiles.push(path.basename(filePath));
            }
        }
    });

    transaction(filePaths);

    return {
        success: successCount,
        failed: failedCount,
        updated: updatedCount,
        failedFiles: failedFiles
    };
});

// Extract ShipperRefNum from XML - checks all instances
function extractShipperRef(xmlContent) {
    const matches = xmlContent.match(/<ShipperRefNum[^>]*>([^<]*)<\/ShipperRefNum>/gi);
    if (matches) {
        for (const match of matches) {
            const value = match.replace(/<\/?ShipperRefNum[^>]*>/gi, '').trim();
            if (value && value.length > 0) {
                return value;
            }
        }
    }
    return null;
}

// Extract other entry data
function extractEntryData(xmlContent) {
    const extract = (tag) => {
        const match = xmlContent.match(new RegExp(`<${tag}[^>]*>([^<]*)<\/${tag}>`, 'i'));
        return match ? match[1].trim() : '';
    };

    return {
        entryNum: extract('EntryNum'),
        impName: extract('ImpName'),
        impNum: extract('ImpNum'),
        ultConsName: extract('UltConsName'),
        ultConsNum: extract('UltConsNum'),
        portEntry: extract('PortEntry'),
        entryDate: extract('EntryDate') || extract('EntrySummDate'),
        totalValue: parseFloat(extract('TotEntVal')) || 0
    };
}

// Search entries
ipcMain.handle('search-entry', async (event, searchTerm) => {
    try {
        // Normalize search term (remove leading zeros after letters)
        const normalizedSearch = searchTerm.replace(/([A-Z]+)0+(\d+)/i, '$1$2');

        const query = `
            SELECT * FROM entries
            WHERE shipper_ref = ?
               OR shipper_ref = ?
               OR shipper_ref LIKE ?
               OR shipper_ref LIKE ?
            LIMIT 1
        `;

        const result = db.prepare(query).get(
            searchTerm,
            normalizedSearch,
            searchTerm + '%',
            normalizedSearch + '%'
        );

        return result;
    } catch (error) {
        console.error('Search error:', error);
        return null;
    }
});

// Get statistics
ipcMain.handle('get-stats', async () => {
    try {
        const stats = db.prepare(`
            SELECT
                COUNT(*) as total_entries,
                COUNT(DISTINCT shipper_ref) as unique_refs,
                SUM(LENGTH(xml_content)) as total_size,
                MAX(updated_at) as last_update
            FROM entries
        `).get();

        return stats;
    } catch (error) {
        console.error('Stats error:', error);
        return { total_entries: 0, unique_refs: 0, total_size: 0 };
    }
});

// List all entries
ipcMain.handle('list-entries', async (event, limit = 100, offset = 0) => {
    try {
        const entries = db.prepare(`
            SELECT shipper_ref, entry_num, imp_name, entry_date, file_name
            FROM entries
            ORDER BY updated_at DESC
            LIMIT ? OFFSET ?
        `).all(limit, offset);

        return entries;
    } catch (error) {
        console.error('List error:', error);
        return [];
    }
});

// IPC handler for clearing database
ipcMain.handle('clear-database', async () => {
    try {
        const result = await dialog.showMessageBox(mainWindow, {
            type: 'warning',
            buttons: ['Cancel', 'Clear All Data'],
            defaultId: 0,
            message: 'Clear all database entries?',
            detail: 'This will permanently delete all imported XML data. This action cannot be undone.'
        });

        if (result.response === 1) {
            db.prepare('DELETE FROM entries').run();
            db.prepare('DELETE FROM metadata').run();
            mainWindow.webContents.send('database-cleared');
            return { success: true };
        }
        return { success: false, cancelled: true };
    } catch (error) {
        console.error('Error clearing database:', error);
        return { success: false, error: error.message };
    }
});

// Clear database (for menu)
function clearDatabase() {
    dialog.showMessageBox(mainWindow, {
        type: 'warning',
        buttons: ['Cancel', 'Clear All Data'],
        defaultId: 0,
        message: 'Clear all database entries?',
        detail: 'This will permanently delete all imported XML data. This action cannot be undone.'
    }).then(result => {
        if (result.response === 1) {
            db.prepare('DELETE FROM entries').run();
            db.prepare('DELETE FROM metadata').run();
            mainWindow.webContents.send('database-cleared');
        }
    });
}

// Import entire folder
async function importFolder() {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openDirectory'],
        title: 'Select folder containing XML files'
    });

    if (!result.canceled && result.filePaths.length > 0) {
        const folderPath = result.filePaths[0];
        const files = await fs.readdir(folderPath);
        const xmlFiles = files
            .filter(file => file.toLowerCase().endsWith('.xml'))
            .map(file => path.join(folderPath, file));

        if (xmlFiles.length > 0) {
            mainWindow.webContents.send('import-folder', xmlFiles);
        } else {
            dialog.showMessageBox(mainWindow, {
                type: 'info',
                message: 'No XML files found',
                detail: 'The selected folder does not contain any XML files.'
            });
        }
    }
}

// Handle file dialog
ipcMain.handle('show-file-dialog', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
        properties: ['openFile', 'multiSelections'],
        filters: [
            { name: 'XML Files', extensions: ['xml'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    });

    return result.canceled ? [] : result.filePaths;
});

ipcMain.handle('fill-form-7501-pdf', async (event, xmlContent, outputFileName) => {
    console.log('IPC handler called: fill-form-7501-pdf');
    console.log('Output filename:', outputFileName);

    try {
        // Lazy load the PDF filler module
        const { fillForm7501PDF } = require('./form-7501-pdf-filler');

        const { DOMParser } = require('xmldom');
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

        const outputDir = path.join(app.getPath('documents'), 'CustomsForms');
        console.log('Output directory:', outputDir);

        await fs.mkdir(outputDir, { recursive: true });

        const outputPath = path.join(outputDir, outputFileName);
        console.log('Full output path:', outputPath);

        await fillForm7501PDF(xmlDoc, outputPath);

        console.log('PDF created successfully');
        return { success: true, filePath: outputPath };
    } catch (error) {
        console.error('Error filling Form 7501 PDF:', error);
        console.error('Error stack:', error.stack);
        return { success: false, error: error.message, stack: error.stack };
    }
});

ipcMain.handle('open-pdf', async (event, filePath) => {
    try {
        await shell.openPath(filePath);
        return { success: true };
    } catch (error) {
        console.error('Error opening PDF:', error);
        return { success: false, error: error.message };
    }
});

ipcMain.handle('fill-form-3461-pdf', async (event, xmlContent, outputFileName) => {
    console.log('IPC handler called: fill-form-3461-pdf');
    console.log('Output filename:', outputFileName);

    try {
        // Lazy load the PDF filler module
        const { fillForm3461PDF } = require('./form-3461-pdf-filler');

        const { DOMParser } = require('xmldom');
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

        const outputDir = path.join(app.getPath('documents'), 'CustomsForms');
        console.log('Output directory:', outputDir);

        await fs.mkdir(outputDir, { recursive: true });

        const outputPath = path.join(outputDir, outputFileName);
        console.log('Full output path:', outputPath);

        await fillForm3461PDF(xmlDoc, outputPath);

        console.log('PDF created successfully');
        return { success: true, filePath: outputPath };
    } catch (error) {
        console.error('Error filling Form 3461 PDF:', error);
        console.error('Error stack:', error.stack);
        return { success: false, error: error.message, stack: error.stack };
    }
});

ipcMain.handle('fill-form-3520-1-pdf', async (event, xmlContent, outputFileName) => {
    console.log('IPC handler called: fill-form-3520-1-pdf');
    console.log('Output filename:', outputFileName);

    try {
        // Lazy load the PDF filler module
        const { fillForm3520_1 } = require('./form-3520-1-pdf-filler');

        const outputDir = path.join(app.getPath('documents'), 'CustomsForms');
        console.log('Output directory:', outputDir);

        await fs.mkdir(outputDir, { recursive: true });

        const outputPath = path.join(outputDir, outputFileName);
        console.log('Full output path:', outputPath);

        await fillForm3520_1(xmlContent, outputPath);

        console.log('PDF created successfully');
        return { success: true, filePath: outputPath };
    } catch (error) {
        console.error('Error filling Form 3520-1 PDF:', error);
        console.error('Error stack:', error.stack);
        return { success: false, error: error.message, stack: error.stack };
    }
});

ipcMain.handle('fill-form-hs7-pdf', async (event, xmlContent, outputFileName) => {
    console.log('IPC handler called: fill-form-hs7-pdf');
    console.log('Output filename:', outputFileName);

    try {
        // Lazy load the PDF filler module
        const { fillFormHS7PDF } = require('./form-hs7-pdf-filler');

        const { DOMParser } = require('xmldom');
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

        const outputDir = path.join(app.getPath('documents'), 'CustomsForms');
        console.log('Output directory:', outputDir);

        await fs.mkdir(outputDir, { recursive: true });

        const outputPath = path.join(outputDir, outputFileName);
        console.log('Full output path:', outputPath);

        await fillFormHS7PDF(xmlDoc, outputPath);

        console.log('PDF created successfully');
        return { success: true, filePath: outputPath };
    } catch (error) {
        console.error('Error filling Form HS-7 PDF:', error);
        console.error('Error stack:', error.stack);
        return { success: false, error: error.message, stack: error.stack };
    }
});