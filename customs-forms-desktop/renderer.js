let currentEntry = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    updateStats();
});

function setupEventListeners() {
    // Drop zone for files
    const dropZone = document.getElementById('dropZone');

    dropZone.addEventListener('click', async () => {
        const files = await window.electronAPI.showFileDialog();
        if (files.length > 0) {
            importFiles(files);
        }
    });

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');

        const files = Array.from(e.dataTransfer.files)
            .filter(file => file.name.toLowerCase().endsWith('.xml'))
            .map(file => file.path);

        if (files.length > 0) {
            importFiles(files);
        }
    });

    // Search on Enter key
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchEntry();
        }
    });

    // IPC event listeners
    window.electronAPI.onDatabaseCleared(() => {
        showNotification('Database cleared successfully', 'success');
        updateStats();
        document.getElementById('resultsSection').classList.remove('active');
        document.getElementById('entriesListSection').style.display = 'none';
    });

    window.electronAPI.onTriggerImport(async () => {
        const files = await window.electronAPI.showFileDialog();
        if (files.length > 0) {
            importFiles(files);
        }
    });

    window.electronAPI.onImportFolder((files) => {
        if (files.length > 0) {
            showNotification(`Found ${files.length} XML files in folder`, 'success');
            importFiles(files);
        }
    });
}

async function importFiles(filePaths) {
    const modal = document.getElementById('progressModal');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');

    modal.classList.add('active');

    let processed = 0;

    // Listen for progress updates
    window.electronAPI.onImportProgress((data) => {
        processed = data.current;
        const percent = Math.round((processed / data.total) * 100);
        progressFill.style.width = percent + '%';
        progressFill.textContent = percent + '%';
        progressText.textContent = `Processing: ${data.fileName} (${processed}/${data.total})`;
    });

    try {
        const result = await window.electronAPI.importFiles(filePaths);

        modal.classList.remove('active');

        let message = `Imported ${result.success} files successfully`;
        if (result.updated > 0) {
            message += ` (${result.updated} updated)`;
        }
        if (result.failed > 0) {
            message += `. ${result.failed} files failed.`;
            if (result.failedFiles.length > 0) {
                console.log('Failed files:', result.failedFiles);
            }
        }

        showNotification(message, result.failed > 0 ? 'warning' : 'success');
        updateStats();
    } catch (error) {
        modal.classList.remove('active');
        showNotification('Error importing files: ' + error.message, 'error');
    }
}

async function searchEntry() {
    const searchValue = document.getElementById('searchInput').value.trim();

    if (!searchValue) {
        showNotification('Please enter a Shipper Reference Number', 'error');
        return;
    }

    try {
        const entry = await window.electronAPI.searchEntry(searchValue);

        if (entry) {
            currentEntry = entry;
            displayEntryInfo(entry);
            showNotification('Entry found!', 'success');
        } else {
            showNotification(`No entry found for: ${searchValue}`, 'error');
            document.getElementById('resultsSection').classList.remove('active');
        }
    } catch (error) {
        showNotification('Search error: ' + error.message, 'error');
    }
}

function displayEntryInfo(entry) {
    const resultsSection = document.getElementById('resultsSection');
    const infoGrid = document.getElementById('entryInfoGrid');

    const fields = [
        { label: 'Shipper Reference', value: entry.shipper_ref },
        { label: 'Entry Number', value: entry.entry_num },
        { label: 'Importer Name', value: entry.imp_name },
        { label: 'Importer Number', value: entry.imp_num },
        { label: 'Consignee Name', value: entry.ult_cons_name },
        { label: 'Consignee Number', value: entry.ult_cons_num },
        { label: 'Port of Entry', value: entry.port_entry },
        { label: 'Entry Date', value: entry.entry_date },
        { label: 'Total Value', value: entry.total_value ? `$${entry.total_value.toFixed(2)}` : 'N/A' },
        { label: 'File Name', value: entry.file_name }
    ];

    infoGrid.innerHTML = fields.map(field => `
        <div class="info-item">
            <div class="info-label">${field.label}</div>
            <div class="info-value">${field.value || 'N/A'}</div>
        </div>
    `).join('');

    resultsSection.classList.add('active');
    document.getElementById('entriesListSection').style.display = 'none';
}

async function showAllEntries() {
    try {
        const entries = await window.electronAPI.listEntries(1000, 0);

        if (entries.length === 0) {
            showNotification('No entries in database', 'warning');
            return;
        }

        const listSection = document.getElementById('entriesListSection');
        const entriesList = document.getElementById('entriesList');

        entriesList.innerHTML = entries.map(entry => `
            <div class="entry-row" onclick="selectEntry('${entry.shipper_ref}')">
                <strong>${entry.shipper_ref}</strong> -
                ${entry.imp_name || 'N/A'} -
                ${entry.entry_date || 'N/A'} -
                ${entry.file_name}
            </div>
        `).join('');

        listSection.style.display = 'block';
        document.getElementById('resultsSection').classList.remove('active');

        showNotification(`Showing ${entries.length} entries`, 'success');
    } catch (error) {
        showNotification('Error loading entries: ' + error.message, 'error');
    }
}

async function selectEntry(shipperRef) {
    document.getElementById('searchInput').value = shipperRef;
    await searchEntry();
    document.getElementById('entriesListSection').style.display = 'none';
}

async function updateStats() {
    try {
        const stats = await window.electronAPI.getStats();

        document.getElementById('totalEntries').textContent = stats.total_entries || 0;

        // Convert size to MB
        const sizeMB = ((stats.total_size || 0) / (1024 * 1024)).toFixed(2);
        document.getElementById('dbSize').textContent = `${sizeMB} MB`;

        // Format last update
        if (stats.last_update) {
            const date = new Date(stats.last_update);
            document.getElementById('lastUpdate').textContent = date.toLocaleString();
        } else {
            document.getElementById('lastUpdate').textContent = 'Never';
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

async function clearDatabase() {
    try {
        const result = await window.electronAPI.clearDatabase();
        if (result.success) {
            showNotification('Database cleared successfully', 'success');
            // Refresh stats
            await updateStats();
            // Clear current entry display
            currentEntry = null;
            const entryDetailsEl = document.getElementById('entryDetails');
            if (entryDetailsEl) {
                entryDetailsEl.innerHTML = '<p class="no-entry">Search for an entry to view details</p>';
            }
            // Clear search results if showing
            const resultsContainer = document.getElementById('resultsContainer');
            if (resultsContainer) {
                resultsContainer.style.display = 'none';
            }
        } else if (!result.cancelled) {
            showNotification('Failed to clear database', 'error');
        }
    } catch (error) {
        console.error('Error clearing database:', error);
        showNotification(`Error: ${error.message}`, 'error');
    }
}

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type === 'error' ? 'error' : type === 'warning' ? 'warning' : ''} show`;

    setTimeout(() => {
        notification.classList.remove('show');
    }, 4000);
}

// Form generation functions (using the XML content stored in database)
async function generateForm(formType) {
    if (!currentEntry || !currentEntry.xml_content) {
        showNotification('No entry selected', 'error');
        return;
    }

    // Parse the XML content
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(currentEntry.xml_content, 'text/xml');

    // Generate the appropriate form
    switch(formType) {
        case '3461':
            // Use PDF filling for Form 3461 - handles its own notifications
            await generateForm3461PDF(xmlDoc);
            return;
        case '3520-1':
            // Use PDF filling for Form 3520-1 - handles its own notifications
            await generateForm3520_1PDF(xmlDoc);
            return;
        case '7501':
            // Use PDF filling for Form 7501 - handles its own notifications
            await generateForm7501PDF(xmlDoc);
            return;
        case 'HS-7':
            // Use PDF filling for Form HS-7 - handles its own notifications
            await generateFormHS7PDF(xmlDoc);
            return;
    }

    showNotification(`Generated Form ${formType}`, 'success');
}

async function generateForm7501PDF(xmlDoc) {
    try {
        showNotification('Generating PDF...', 'success');

        const shipperRef = currentEntry.shipper_ref || 'unknown';
        const sanitizedRef = shipperRef.replace(/[^a-zA-Z0-9-_]/g, '_');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const outputFileName = `Form_7501_${sanitizedRef}_${timestamp}.pdf`;

        console.log('Requesting PDF generation:', outputFileName);
        const result = await window.electronAPI.fillForm7501PDF(currentEntry.xml_content, outputFileName);
        console.log('PDF generation result:', result);

        if (result.success) {
            const fileName = result.filePath.split('\\').pop().split('/').pop();
            showNotification(`PDF saved to Documents/CustomsForms/${fileName} - Opening...`, 'success');

            const openResult = await window.electronAPI.openPDF(result.filePath);
            console.log('Open PDF result:', openResult);

            if (!openResult.success) {
                showNotification(`PDF saved but could not open: ${result.filePath}`, 'warning');
            }
        } else {
            showNotification(`Error generating PDF: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error generating Form 7501 PDF:', error);
        showNotification(`Error: ${error.message}`, 'error');
    }
}

async function generateForm3461PDF(xmlDoc) {
    try {
        showNotification('Generating Form 3461 PDF...', 'success');

        const shipperRef = currentEntry.shipper_ref || 'unknown';
        const sanitizedRef = shipperRef.replace(/[^a-zA-Z0-9-_]/g, '_');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const outputFileName = `Form_3461_${sanitizedRef}_${timestamp}.pdf`;

        console.log('Requesting Form 3461 PDF generation:', outputFileName);
        const result = await window.electronAPI.fillForm3461PDF(currentEntry.xml_content, outputFileName);
        console.log('PDF generation result:', result);

        if (result.success) {
            const fileName = result.filePath.split('\\').pop().split('/').pop();
            showNotification(`PDF saved to Documents/CustomsForms/${fileName} - Opening...`, 'success');

            const openResult = await window.electronAPI.openPDF(result.filePath);
            console.log('Open PDF result:', openResult);

            if (!openResult.success) {
                showNotification(`PDF saved but could not open: ${result.filePath}`, 'warning');
            }
        } else {
            showNotification(`Error generating PDF: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error generating Form 3461 PDF:', error);
        showNotification(`Error: ${error.message}`, 'error');
    }
}

async function generateForm3520_1PDF(xmlDoc) {
    try {
        showNotification('Generating EPA Form 3520-1 PDF...', 'success');

        const shipperRef = currentEntry.shipper_ref || 'unknown';
        const sanitizedRef = shipperRef.replace(/[^a-zA-Z0-9-_]/g, '_');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const outputFileName = `Form_3520-1_${sanitizedRef}_${timestamp}.pdf`;

        console.log('Requesting EPA Form 3520-1 PDF generation:', outputFileName);
        const result = await window.electronAPI.fillForm3520_1PDF(currentEntry.xml_content, outputFileName);
        console.log('PDF generation result:', result);

        if (result.success) {
            const fileName = result.filePath.split('\\').pop().split('/').pop();
            showNotification(`PDF saved to Documents/CustomsForms/${fileName} - Opening...`, 'success');

            const openResult = await window.electronAPI.openPDF(result.filePath);
            console.log('Open PDF result:', openResult);

            if (!openResult.success) {
                showNotification(`PDF saved but could not open: ${result.filePath}`, 'warning');
            }
        } else {
            showNotification(`Error generating PDF: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error generating EPA Form 3520-1 PDF:', error);
        showNotification(`Error: ${error.message}`, 'error');
    }
}

async function generateFormHS7PDF(xmlDoc) {
    try {
        showNotification('Generating Form HS-7 PDF...', 'success');

        const shipperRef = currentEntry.shipper_ref || 'unknown';
        const sanitizedRef = shipperRef.replace(/[^a-zA-Z0-9-_]/g, '_');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const outputFileName = `Form_HS7_${sanitizedRef}_${timestamp}.pdf`;

        console.log('Requesting Form HS-7 PDF generation:', outputFileName);
        const result = await window.electronAPI.fillFormHS7PDF(currentEntry.xml_content, outputFileName);
        console.log('PDF generation result:', result);

        if (result.success) {
            const fileName = result.filePath.split('\\').pop().split('/').pop();
            showNotification(`PDF saved to Documents/CustomsForms/${fileName} - Opening...`, 'success');

            const openResult = await window.electronAPI.openPDF(result.filePath);
            console.log('Open PDF result:', openResult);

            if (!openResult.success) {
                showNotification(`PDF saved but could not open: ${result.filePath}`, 'warning');
            }
        } else {
            showNotification(`Error generating PDF: ${result.error}`, 'error');
        }
    } catch (error) {
        console.error('Error generating Form HS-7 PDF:', error);
        showNotification(`Error: ${error.message}`, 'error');
    }
}

function printAllForms() {
    if (!currentEntry || !currentEntry.xml_content) {
        showNotification('No entry selected', 'error');
        return;
    }

    // Parse the XML content
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(currentEntry.xml_content, 'text/xml');

    // Generate all forms with a slight delay between each
    const formTypes = ['3461', '3520-1', '7501', 'HS-7'];
    formTypes.forEach((type, index) => {
        setTimeout(() => {
            generateForm(type);
        }, index * 500); // 500ms delay between each form
    });

    showNotification('All forms generated. Use print button on each form window.', 'success');
}

// Helper function to format dates
function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'
        });
    } catch {
        return dateString;
    }
}

// Helper function to format currency
function formatCurrency(value) {
    if (!value) return '$0.00';
    try {
        const num = parseFloat(value);
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(num);
    } catch {
        return value;
    }
}

// Form generation functions with complete implementations
function generateForm3461_OLD(xmlDoc) {
    const getXMLValue = (selector) => {
        const element = xmlDoc.querySelector(selector);
        return element ? element.textContent.trim() : '';
    };

    // Get ultimate consignee address parts
    const ultConsAddress = getXMLValue('UltConsAddrLin1') + ' ' + getXMLValue('UltConsAddrLin2');
    const ultConsCityStateZip = getXMLValue('UltConsCity') + ', ' + getXMLValue('UltConsState') + ' ' + getXMLValue('UltConsZIP');

    // Get importer address parts
    const impAddress = getXMLValue('ImpAddrLin1') + ' ' + getXMLValue('ImpAddrLin2');
    const impCityStateZip = getXMLValue('ImpCity') + ', ' + getXMLValue('ImpState') + ' ' + getXMLValue('ImpZIP');

    // Create new window for the form
    const formWindow = window.open('', '_blank');
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>CBP Form 3461 - Entry/Immediate Delivery</title>
            <style>
                @page { size: 8.5in 11in; margin: 0.5in; }
                body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
                @media print {
                    .no-print { display: none !important; }
                }
                .print-btn {
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    padding: 10px 20px;
                    background: #2c3e50;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    z-index: 1000;
                }
                .print-btn:hover { background: #34495e; }
            </style>
        </head>
        <body>
            <button class="print-btn no-print" onclick="window.print()">Print Form</button>
            <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 20px; max-width: 8.5in; margin: 0 auto;">
                <!-- Header -->
                <div style="text-align: center; margin-bottom: 10px;">
                    <div style="font-weight: bold;">DEPARTMENT OF HOMELAND SECURITY</div>
                    <div style="font-weight: bold;">U.S. Customs and Border Protection</div>
                    <div style="font-weight: bold; margin-top: 10px;">ENTRY/IMMEDIATE DELIVERY</div>
                    <div style="position: absolute; right: 40px; top: 40px;">CST # ${getXMLValue('CustTeamNum')}</div>
                </div>

                <!-- Filer Information -->
                <div style="border: 1px solid black; padding: 5px; margin-bottom: 10px; font-size: 10px;">
                    <div>FILER CODE: ${getXMLValue('FilerCode')} ${getXMLValue('ClientName')}</div>
                    <div>${getXMLValue('ImpAddrLin1')}</div>
                    <div>${getXMLValue('ImpCity')}, ${getXMLValue('ImpState')} ${getXMLValue('ImpZIP')}</div>
                    <div>Phone: 410-631-1860 Fax: 410-633-2340</div>
                    <div style="margin-top: 5px;">ABI CERTIFIED</div>
                </div>

                <!-- Main Form Grid -->
                <table style="width: 100%; border-collapse: collapse;">
                    <!-- Row 1 -->
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">1. ARRIVAL DATE</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('ImpDate'))}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">2. ELECTED ENTRY DATE</div>
                            <div style="font-weight: bold;">${formatDate(getXMLValue('EntryDate'))}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">3. ENTRY TYPE CODE / NAME</div>
                            <div style="font-weight: bold;">${getXMLValue('EntryType')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">4. ENTRY NUMBER</div>
                            <div style="font-weight: bold;">${getXMLValue('EntryNum')}</div>
                        </td>
                    </tr>
                    <!-- Row 2 -->
                    <tr>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">5. PORT</div>
                            <div style="font-weight: bold;">${getXMLValue('PortEntry')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">6. SINGLE TRANS. BOND</div>
                            <div style="font-weight: bold;"></div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">7. BROKER / IMPORTER FILE NUMBER</div>
                            <div style="font-weight: bold;">${getXMLValue('BrokRefNum')}</div>
                        </td>
                    </tr>
                    <!-- Row 3 -->
                    <tr>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">8. CONSIGNEE NUMBER</div>
                            <div style="font-weight: bold;">${getXMLValue('UltConsNum')}</div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">9. IMPORTER NUMBER</div>
                            <div style="font-weight: bold;">${getXMLValue('ImpNum')}</div>
                        </td>
                    </tr>
                    <!-- Row 4 -->
                    <tr>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">10. ULTIMATE CONSIGNEE NAME</div>
                            <div style="font-weight: bold;">${getXMLValue('UltConsName')}</div>
                            <div>${ultConsAddress}</div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">11. IMPORTER OF RECORD NAME</div>
                            <div style="font-weight: bold;">${getXMLValue('ImpName')}</div>
                            <div>${impAddress}</div>
                        </td>
                    </tr>
                    <!-- Row 5 -->
                    <tr>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">12. CARRIER CODE</div>
                            <div style="font-weight: bold;">${getXMLValue('SCAC')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">13. VOYAGE/FLIGHT/TRIP</div>
                            <div style="font-weight: bold;">${getXMLValue('VFTMnfstNum')}</div>
                        </td>
                        <td colspan="2" style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px;">14. LOCATION OF GOODS-CODE(S)/NAME(S)</div>
                            <div style="font-weight: bold;">${getXMLValue('LocnGoods')}</div>
                        </td>
                    </tr>
                </table>

                <!-- Line Items Table -->
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 15%;">
                            <div style="font-size: 9px;">21. IT/BL/AWB CODE</div>
                            <div style="color: red;">${getXMLValue('IssrCodeMastBillNum') || 'Master or Regular'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px;">22. IT/BL/AWB NO.</div>
                            <div style="color: red;">${getXMLValue('MastBillNum') || 'BL Code / Bill Number'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 15%;">
                            <div style="font-size: 9px;">23. MANIFEST QUANTITY</div>
                            <div style="color: red;">${getXMLValue('Quantity')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 15%;">
                            <div style="font-size: 9px;">24. H.S. NUMBER</div>
                            <div style="color: red;">${getXMLValue('TarNum') || 'HS Number'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 15%;">
                            <div style="font-size: 9px;">25. COUNTRY OF ORIGIN</div>
                            <div style="color: red;">${getXMLValue('CntryOrig') || 'Cntry Orig'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 15%;">
                            <div style="font-size: 9px;">26. MANUFACTURER NO.</div>
                            <div style="color: red;">${getXMLValue('MfgID') || 'Mfg No'}</div>
                        </td>
                    </tr>
                </table>

                <!-- Certification Section -->
                <div style="margin-top: 20px; border: 1px solid black; padding: 10px;">
                    <div style="font-size: 10px; font-weight: bold;">27. CERTIFICATION</div>
                    <div style="font-size: 9px; margin: 10px 0;">
                        I hereby make application for entry/immediate delivery. I certify that the above information is accurate,
                        the bond is sufficient, valid, and current, and that all requirements of 19 CFR Part 142 have been met.
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-top: 15px;">
                        <div>
                            <div style="border-bottom: 1px solid black; width: 250px; text-align: center; color: red;">
                                ${getXMLValue('Signature') || 'ALL WAYS INTERNATIONAL SHIPPING, INC., ATTY-I'}
                            </div>
                            <div style="font-size: 9px; text-align: center;">SIGNATURE OF APPLICANT</div>
                        </div>
                        <div>
                            <div style="border-bottom: 1px solid black; width: 120px; text-align: center;">410-631-1860</div>
                            <div style="font-size: 9px; text-align: center;">PHONE NO.</div>
                        </div>
                        <div>
                            <div style="border-bottom: 1px solid black; width: 100px; text-align: center; color: red;">
                                ${formatDate(getXMLValue('EntryDate')) || '08/01/2020'}
                            </div>
                            <div style="font-size: 9px; text-align: center;">DATE</div>
                        </div>
                    </div>
                </div>

                <!-- CBP Use Only Section -->
                <div style="display: flex; gap: 10px; margin-top: 10px;">
                    <div style="flex: 1; border: 1px solid black; padding: 10px;">
                        <div style="font-size: 10px; font-weight: bold;">28. CBP USE ONLY</div>
                        <div style="margin-top: 10px;">
                            <label><input type="checkbox"> OTHER AGENCY ACTION REQUIRED, NAMELY:</label><br>
                            <label><input type="checkbox"> CBP EXAMINATION REQUIRED.</label><br>
                            <label><input type="checkbox"> ENTRY REJECTED, BECAUSE:</label>
                        </div>
                    </div>
                    <div style="flex: 1; border: 1px solid black; padding: 10px;">
                        <div style="font-size: 10px; font-weight: bold;">29. BROKER OR OTHER GOVT. AGENCY USE</div>
                        <div style="margin-top: 10px; font-size: 9px;">
                            <div>Req. Exam At: ${getXMLValue('ReqExamAt') || ''}</div>
                            <div>Transfer By: ${getXMLValue('TransferBy') || ''}</div>
                            <div>Entry Bond [ ] Carrier Bond [ ] CHL Bond [ ] CFS Bond [ ]</div>
                            <div>Paired Cities Req: Yes [ ] No [X]</div>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div style="font-size: 8px; margin-top: 20px; text-align: center;">
                    <div>CBP Form 3461 (10/09)</div>
                </div>
            </div>
        </body>
        </html>
    `);
    formWindow.document.close();
}

function generateForm3520(xmlDoc) {
    const getXMLValue = (selector) => {
        const element = xmlDoc.querySelector(selector);
        return element ? element.textContent.trim() : '';
    };

    // Extract manufacturer info from PGALine entities
    const mfEntity = xmlDoc.querySelector('EntLinEntity[EntityCode="MF"]');
    const manufacturerName = mfEntity ? mfEntity.querySelector('Name').textContent.trim() : '';

    // Parse vehicle description to extract year and model
    const vehicleDesc = getXMLValue('OI_Desc');
    let year = '', make = '', model = '';
    if (vehicleDesc) {
        const parts = vehicleDesc.split(' ').filter(p => p);
        if (parts.length >= 3) {
            year = parts[0];
            make = parts[1];
            model = parts.slice(2).join(' ');
        }
    }

    // Create new window for the form
    const formWindow = window.open('', '_blank');
    formWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>EPA Form 3520-1 - Environmental Protection Declaration</title>
            <style>
                @page { size: 8.5in 11in; margin: 0.5in; }
                body { margin: 0; padding: 0; font-family: Arial, sans-serif; }
                @media print {
                    .no-print { display: none !important; }
                }
                .print-btn {
                    position: fixed;
                    top: 10px;
                    right: 10px;
                    padding: 10px 20px;
                    background: #2c3e50;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    z-index: 1000;
                }
                .print-btn:hover { background: #34495e; }
            </style>
        </head>
        <body>
            <button class="print-btn no-print" onclick="window.print()">Print Form</button>
            <div style="font-family: Arial, sans-serif; font-size: 11px; padding: 20px; max-width: 8.5in; margin: 0 auto;">
                <!-- EPA Logo and Header -->
                <div style="text-align: center; margin-bottom: 20px;">
                    <div style="font-size: 18px; font-weight: bold;">⚪EPA</div>
                    <div style="font-weight: bold; margin-top: 10px;">United States Environmental Protection Agency</div>
                    <div style="font-weight: bold; margin-top: 5px;">Declaration Form</div>
                    <div style="font-weight: bold;">Importation of Motor Vehicles and Motor Vehicle Engines Subject to Federal Air Pollution Regulations</div>
                    <div style="font-size: 9px; margin-top: 5px;">U.S. E.P.A., Compliance Division, 2000 Traverwood Drive, Ann Arbor, MI 48105 www.epa.gov/otaq/imports Phone (734) 214-4100 Fax (734) 214-4676</div>
                </div>

                <!-- Form Information -->
                <div style="border: 2px solid black; padding: 10px; margin-bottom: 10px;">
                    <div style="font-size: 10px; margin-bottom: 10px;">
                        This form must be submitted to the U.S. Customs and Border Protection (Customs) (42 USC 7522, 7601; 19 CFR 12.73) for each motor vehicle
                        (including motorcycles, disassembled vehicles, kit cars, light-duty vehicles, light-duty trucks, complete and incomplete heavy-duty vehicles) that is
                        not required for motor vehicles that are imported by their original manufacturer and are new and are covered by an EPA certificate of conformity
                        held by an EPA emission control label. One form per shipment may be used, with attachments including all information required to fully
                        describe each vehicle or engine as below. Check the box below indicating the provisions under which you are importing this vehicle or engine.
                    </div>
                </div>

                <!-- Main Form Table -->
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px; font-weight: bold;">1. Port code:</div>
                            <div>${getXMLValue('PortEntry')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px; font-weight: bold;">2. Entry date:</div>
                            <div style="font-size: 9px;">(mm/dd/yyyy)</div>
                            <div>${formatDate(getXMLValue('EntryDate'))}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px; font-weight: bold;">3. Customs entry number:</div>
                            <div>${getXMLValue('EntryNum')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px; width: 25%;">
                            <div style="font-size: 9px; font-weight: bold;">4. Vehicle Identification Number (VIN), or engine serial number:</div>
                            <div>VIN</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 5px;" colspan="2">
                            <div style="font-size: 9px; font-weight: bold;">5. Manufacture date (mm/yyyy):</div>
                            <div>01/ ${year || 'Manufacture Year'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px; font-weight: bold;">6. Manufacture (make):</div>
                            <div>${manufacturerName || 'MANUFACTURE NAME'}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px;">
                            <div style="font-size: 9px; font-weight: bold;">7. Model:</div>
                            <div>${model || 'VEHICLE MODEL'}</div>
                        </td>
                    </tr>
                    <tr>
                        <td style="border: 1px solid black; padding: 5px;" colspan="2">
                            <div style="font-size: 9px; font-weight: bold;">8. ICI imports only, codes A, C, J, Z:</div>
                        </td>
                        <td style="border: 1px solid black; padding: 5px;" colspan="2">
                            <div style="font-size: 9px; font-weight: bold;">9. EPA Exemption Number, required for codes L, G, I, K, O:</div>
                        </td>
                    </tr>
                </table>

                <!-- Certification Section -->
                <div style="border: 1px solid black; padding: 10px; margin-top: 10px;">
                    <div style="font-size: 10px; font-weight: bold; text-align: center;">Names, Addresses, and Telephone Numbers of Relevant Parties</div>
                    <div style="font-size: 9px; margin-top: 10px;">
                        Certification: I certify that I have read and understand the purpose of this form, the penalties for falsely declaring information, or for providing misleading
                        information,or for concealing a material fact. The information I have provided is correct, and all required attachments are appended to this form. I authorize
                        EPA Enforcement Officers to conduct inspections or testing permitted by the Clean Air Act. I am the owner, importer, or agent for the owner or importer.
                    </div>
                </div>

                <!-- Importer Information -->
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="border: 1px solid black; padding: 10px; width: 33%; vertical-align: top;">
                            <div style="font-size: 9px; font-weight: bold;">10. Importer (code I): must be certificate holder or their agent for shipments of new vehicles prior to introduction into commerce, codes A, C, J, Z: must be ICI):</div>
                            <div style="margin-top: 10px;">${getXMLValue('ImpName')}</div>
                            <div>${getXMLValue('ImpAddrLin1')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 10px; width: 33%; vertical-align: top;">
                            <div style="font-size: 9px; font-weight: bold;">11. Owner:</div>
                            <div style="margin-top: 10px;">${getXMLValue('UltConsName')}</div>
                            <div>${getXMLValue('UltConsAddrLin1')}</div>
                        </td>
                        <td style="border: 1px solid black; padding: 10px; width: 34%; vertical-align: top;">
                            <div style="font-size: 9px; font-weight: bold;">12. Storage contact:</div>
                            <div style="font-size: 9px; font-weight: bold; margin-top: 10px;">13. Signature:</div>
                            <div style="border-bottom: 1px solid black; margin-top: 30px;"></div>
                            <div style="font-size: 9px; margin-top: 5px;">14. Date: <span>${formatDate(getXMLValue('EntryDate'))}</span></div>
                            <div style="font-size: 9px; margin-top: 5px;">15. Name, company and phone (type or print):</div>
                            <div>ALL WAYS INTL SHIPPING INC</div>
                            <div>410-631-1860</div>
                        </td>
                    </tr>
                </table>

                <!-- U.S. conforming and "identical" vehicles Section -->
                <div style="border: 1px solid black; padding: 10px; margin-top: 10px;">
                    <div style="font-size: 10px; font-weight: bold; text-align: center;">U.S. conforming and "identical" vehicles</div>
                    <div style="margin-top: 10px;">
                        <div style="display: flex; gap: 5px; margin-bottom: 5px;">
                            <input type="checkbox" id="codeB">
                            <label for="codeB" style="font-size: 9px;">
                                <strong>code B - U.S. certified - unmodified vehicle</strong> bearing a U.S. EPA emission control label in engine compartment (or on motorcycle frame) in English.
                            </label>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <div style="font-size: 8px; margin-top: 20px;">
                    <div>EPA Form 3520-1 (Rev. 1-14) Previous editions are obsolete</div>
                    <div style="text-align: right;">Page 1 of 2</div>
                </div>
            </div>
        </body>
        </html>
    `);
    formWindow.document.close();
}

// Form 7501 and HS-7 functions are loaded from external files
// They will be available globally after the scripts load