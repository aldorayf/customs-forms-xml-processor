const fs = require('fs');
const { PDFDocument, StandardFonts } = require('pdf-lib');

function getXMLValue(xmlDoc, elementName) {
    const elements = xmlDoc.getElementsByTagName(elementName);
    if (elements.length > 0) {
        for (let i = 0; i < elements.length; i++) {
            const text = elements[i].textContent || elements[i].text || '';
            const trimmed = text.trim();
            if (trimmed) {
                return trimmed;
            }
        }
    }
    return '';
}

function formatDate(dateString) {
    if (!dateString) return '';

    // Parse date in format YYYY-MM-DDTHH:MM:SS and convert to MM-DD-YYYY
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();

    return `${month}-${day}-${year}`;
}

function safeSetText(form, fieldName, value, fontSize = 8, font = null) {
    if (!value) return;

    try {
        const field = form.getTextField(fieldName);
        const maxLength = field.getMaxLength();
        const textToSet = maxLength && value.length > maxLength
            ? value.substring(0, maxLength)
            : value;

        field.setText(textToSet);

        // Set font size and font
        try {
            const acroField = field.acroField;
            const defaultAppearance = `/Helv ${fontSize} Tf 0 g`;
            acroField.setDefaultAppearance(defaultAppearance);
            field.updateAppearances(font);
        } catch (e) {
            console.warn(`Could not set font size for field "${fieldName}": ${e.message}`);
        }
    } catch (error) {
        console.warn(`Error setting field "${fieldName}": ${error.message}`);
    }
}

function getAllXMLValues(xmlDoc, elementName) {
    const elements = xmlDoc.getElementsByTagName(elementName);
    const values = [];
    for (let i = 0; i < elements.length; i++) {
        const text = elements[i].textContent || elements[i].text || '';
        const trimmed = text.trim();
        if (trimmed) {
            values.push(trimmed);
        }
    }
    return values;
}

function getManufacturerInfo(xmlDoc) {
    // Helper to get value from within a specific entity element
    function getEntityValue(entityElement, tagName) {
        const elements = entityElement.getElementsByTagName(tagName);
        if (elements.length > 0) {
            const text = elements[0].textContent || elements[0].text || '';
            return text.trim();
        }
        return '';
    }

    // Helper to get address for a specific EntEntityID
    function getEntityAddress(xmlDoc, entEntityID) {
        const addressInfoElements = xmlDoc.getElementsByTagName('EntEntityAddressInfo');
        for (let i = 0; i < addressInfoElements.length; i++) {
            const idElement = addressInfoElements[i].getElementsByTagName('EntEntityID')[0];
            if (idElement && idElement.textContent.trim() === entEntityID) {
                return getEntityValue(addressInfoElements[i], 'AddressInfo');
            }
        }
        return '';
    }

    console.log('Searching for manufacturer info...');

    // Try to find manufacturer entity in EntEntity (EntityCode="MF")
    const entities = xmlDoc.getElementsByTagName('EntEntity');
    console.log(`Found ${entities.length} EntEntity elements`);

    for (let i = 0; i < entities.length; i++) {
        const entityCodeElements = entities[i].getElementsByTagName('EntityCode');
        if (entityCodeElements.length > 0) {
            const codeText = (entityCodeElements[0].textContent || entityCodeElements[0].text || '').trim();

            if (codeText === 'MF') {
                const entEntityID = getEntityValue(entities[i], 'EntEntityID');
                const mfgInfo = {
                    name: getEntityValue(entities[i], 'Name'),
                    addr1: getEntityAddress(xmlDoc, entEntityID),
                    city: getEntityValue(entities[i], 'City'),
                    state: getEntityValue(entities[i], 'CountrySubCode'),
                    zip: getEntityValue(entities[i], 'PostalCode')
                };
                console.log('Found manufacturer in EntEntity:', mfgInfo);
                return mfgInfo;
            }
        }
    }

    // Also try EntLinEntity if EntEntity not found
    const entLinEntities = xmlDoc.getElementsByTagName('EntLinEntity');
    console.log(`Found ${entLinEntities.length} EntLinEntity elements`);

    for (let i = 0; i < entLinEntities.length; i++) {
        const entityCodeElements = entLinEntities[i].getElementsByTagName('EntityCode');
        if (entityCodeElements.length > 0) {
            const codeText = (entityCodeElements[0].textContent || entityCodeElements[0].text || '').trim();

            if (codeText === 'MF') {
                const entLinEntityID = getEntityValue(entLinEntities[i], 'EntLinEntityID');
                const mfgInfo = {
                    name: getEntityValue(entLinEntities[i], 'Name'),
                    addr1: '', // EntLinEntity doesn't have separate address info
                    city: getEntityValue(entLinEntities[i], 'City'),
                    state: getEntityValue(entLinEntities[i], 'CountrySubCode'),
                    zip: getEntityValue(entLinEntities[i], 'PostalCode')
                };
                console.log('Found manufacturer in EntLinEntity:', mfgInfo);
                return mfgInfo;
            }
        }
    }

    // Fallback to MfgID if entity not found
    console.log('No manufacturer entity found, using MfgID fallback');
    return {
        name: getXMLValue(xmlDoc, 'MfgID'),
        addr1: '',
        city: '',
        state: '',
        zip: ''
    };
}

async function fillForm3461PDF(xmlDoc, outputPath) {
    try {
        const path = require('path');
        const os = require('os');

        // Use Windows path format - check multiple possible locations
        let templatePath;
        const possiblePaths = [
            path.join(__dirname, 'CBP_Form_3461.pdf'),
            path.join(os.homedir(), 'Downloads', 'CBP_Form_3461.pdf'),
            'C:\\Users\\aldof\\Downloads\\CBP_Form_3461.pdf'
        ];

        for (const testPath of possiblePaths) {
            if (fs.existsSync(testPath)) {
                templatePath = testPath;
                console.log('Found PDF template at:', templatePath);
                break;
            }
        }

        if (!templatePath) {
            throw new Error('CBP Form 3461 PDF template not found. Please place CBP_Form_3461.pdf in the app directory or Downloads folder.');
        }

        const pdfBytes = fs.readFileSync(templatePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();

        // Embed Helvetica font for consistent sizing
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

        // Helper function that includes font
        const setText = (fieldName, value) => safeSetText(form, fieldName, value, 8, helveticaFont);

        // Block 1: Port of Entry
        setText('1 Port of Entry', getXMLValue(xmlDoc, 'PortEntry'));

        // Block 3: Importer Number
        setText('3 IMPORTER NUMBER', getXMLValue(xmlDoc, 'ImpNum'));

        // Block 5: Entry Number
        setText('5 ENTRY NUMBER', getXMLValue(xmlDoc, 'EntryNum'));

        // Block 7: Entry Value
        setText('7 ENTRY VALUE', getXMLValue(xmlDoc, 'InvValue'));

        // Block 9: Entry Type
        setText('9 ENTRY TYPE', getXMLValue(xmlDoc, 'EntryType'));

        // Block 12: Port of Unlading
        setText('12 PORT OF UNLADING', getXMLValue(xmlDoc, 'PortUnlading'));

        // Block 16: Conveyance Name/FTZ Zone ID (ImpVesselName)
        setText('16 CONVEYANCE NAMEFTZ ZONE ID', getXMLValue(xmlDoc, 'ImpVesselName'));

        // Block 18: Reference ID Number (Shipper Reference)
        setText('18 REFERENCE ID NUMBER max of 50 characters UM10814431NORFOLK COCO', getXMLValue(xmlDoc, 'ShipperRefNum'));

        // DATE field
        const today = new Date();
        const todayFormatted = formatDate(today.toISOString());
        setText('DATE', todayFormatted);

        // Get manufacturer information
        const mfgInfo = getManufacturerInfo(xmlDoc);

        // Box 20 - Row 1: Manufacturer (with "Manufacture" box checked)
        setText('20 Manufacturer Name', mfgInfo.name);
        setText('20 Manufacturer Street', mfgInfo.addr1);
        setText('20 Manufacturer City', mfgInfo.city);
        setText('20 Manufacturer State', mfgInfo.state);
        setText('20 Manufacturer Zipcode', mfgInfo.zip);

        // Box 20 - Row 2, 3, 4: Selling Party (with "Selling Party" box checked) - Use UltCons info
        setText('Selling Party Name', getXMLValue(xmlDoc, 'UltConsName'));
        setText('20 Selling Party Street', getXMLValue(xmlDoc, 'UltConsAddrLin1'));
        setText('20 Selling Party City', getXMLValue(xmlDoc, 'UltConsCity'));
        setText('20 Selling Party State', getXMLValue(xmlDoc, 'UltConsState'));
        setText('20 Selling Party Zipcode', getXMLValue(xmlDoc, 'UltConsZIP'));

        // Box 21 - Row 2 where "Selling Party" and "SSN" is checked - enter UltConsNum
        setText('CBP Assigned SSN IRS', getXMLValue(xmlDoc, 'UltConsNum'));

        // Released Date - use RelDate field
        setText('RELEASED DATE', formatDate(getXMLValue(xmlDoc, 'RelDate')));

        // Container(s) - use ContainerNum field
        setText('CONTAINER NUMB', getXMLValue(xmlDoc, 'ContainerNum'));

        // Weight
        setText('WEIGHT', getXMLValue(xmlDoc, 'GrossWt'));

        // Value
        setText('VALUE', getXMLValue(xmlDoc, 'InvValue'));

        // Box 24 Line 1 - HTS Code
        const tarNums = getAllXMLValues(xmlDoc, 'TarNum');
        if (tarNums.length > 0) {
            setText('1', tarNums[0]); // Box 24 Line 1 HTS Code
        }

        // Box 24 - Country of Origin
        setText('COUNTRY OF ORIGIN', getXMLValue(xmlDoc, 'CntryOrig'));

        // Box 28 - SCAC
        setText('28 SCACCARRIER ID', getXMLValue(xmlDoc, 'SCAC'));

        // Box 29: Inbond Number
        setText('29 INBOND NUMBER', getXMLValue(xmlDoc, 'ITNum'));

        // Box 30 - B/L Number (MastBillNum / HsBillNum)
        const mastBillNum = getXMLValue(xmlDoc, 'MastBillNum');
        const hsBillNum = getXMLValue(xmlDoc, 'HsBillNum');
        const bolNumber = `${mastBillNum}${hsBillNum ? ' / ' + hsBillNum : ''}`.trim();
        setText('30 BOL NUMBER', bolNumber);

        // Box 33 - Voyage/Flight/Trip (VFTMnfstNum)
        setText('33 VOYAGEFLTTRIP', getXMLValue(xmlDoc, 'VFTMnfstNum'));

        // Box 34 - Conveyance (ImpVesselName)
        setText('34 CONVEYANCE', getXMLValue(xmlDoc, 'ImpVesselName'));

        // Box 35 - Arrival Date (EstDateArrvl)
        setText('35 ARRIVAL DATE', formatDate(getXMLValue(xmlDoc, 'EstDateArrvl')));


        const filledPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, filledPdfBytes);

        console.log(`PDF saved to: ${outputPath}`);
        return outputPath;

    } catch (error) {
        console.error('Error filling PDF form:', error);
        throw error;
    }
}

module.exports = { fillForm3461PDF };
