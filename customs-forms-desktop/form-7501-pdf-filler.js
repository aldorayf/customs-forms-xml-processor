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

function getVehicleInfo(xmlDoc) {
    // Get VIN from PGAIDNumber section specifically (not just any IDNumber)
    let vin = '';
    const pgaIDNumbers = xmlDoc.getElementsByTagName('PGAIDNumber');
    for (let i = 0; i < pgaIDNumbers.length; i++) {
        const idNumber = pgaIDNumbers[i].getElementsByTagName('IDNumber')[0];
        if (idNumber) {
            const value = (idNumber.textContent || idNumber.text || '').trim();
            if (value && value.length > 10) { // VINs are typically 17 characters
                vin = value;
                break;
            }
        }
    }

    // If not found in PGAIDNumber, try VIN field as fallback
    if (!vin) {
        vin = getXMLValue(xmlDoc, 'VIN');
    }

    // Try to parse vehicle description (OI_Desc) for year, make, model
    const vehicleDesc = getXMLValue(xmlDoc, 'OI_Desc');
    let year = '', make = '', model = '';

    if (vehicleDesc) {
        // Format is typically: "YEAR MAKE MODEL"
        const parts = vehicleDesc.trim().split(/\s+/);
        if (parts.length >= 3) {
            year = parts[0];
            make = parts[1];
            model = parts.slice(2).join(' ');
        }
    }

    return { year, make, model, vin };
}

async function fillForm7501PDF(xmlDoc, outputPath) {
    try {
        const path = require('path');
        const os = require('os');

        // Use Windows path format - check multiple possible locations
        let templatePath;
        const possiblePaths = [
            path.join(__dirname, 'CBP_Form_7501.pdf'),
            path.join(os.homedir(), 'Downloads', 'CBP_Form_7501.pdf'),
            'C:\\Users\\aldof\\Downloads\\CBP_Form_7501.pdf'
        ];

        for (const testPath of possiblePaths) {
            if (fs.existsSync(testPath)) {
                templatePath = testPath;
                console.log('Found PDF template at:', templatePath);
                break;
            }
        }

        if (!templatePath) {
            throw new Error('CBP Form 7501 PDF template not found. Please place CBP_Form_7501.pdf in the app directory or Downloads folder.');
        }

        const pdfBytes = fs.readFileSync(templatePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();

        // Embed Helvetica font for consistent sizing
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

        // Helper function that includes font
        const setText = (fieldName, value) => safeSetText(form, fieldName, value, 8, helveticaFont);

        // Block 1: Filer Code / Entry Number
        const filerCode = getXMLValue(xmlDoc, 'FilerCode');
        const entryNum = getXMLValue(xmlDoc, 'EntryNum');
        setText('1 Filer CodeEntry Number', `${filerCode} ${entryNum}`.trim());

        // Block 2: Entry Type
        setText('2 Entry Type', getXMLValue(xmlDoc, 'EntryType'));

        // Block 3: Summary Date (MM-DD-YYYY)
        setText('3 Summary Date', formatDate(getXMLValue(xmlDoc, 'EntrySummDate')));

        // Block 4: Surety Number and Code
        const suretyNum = getXMLValue(xmlDoc, 'SuretyNum');
        const suretyCode = getXMLValue(xmlDoc, 'SuretyCode');
        setText('4 Surety Number', `${suretyNum} ${suretyCode}`.trim());

        // Block 5: Bond Type Code
        setText('5 Bond Type', getXMLValue(xmlDoc, 'BondTypeCode'));

        // Block 6: Port Code
        setText('6 Port Code', getXMLValue(xmlDoc, 'PortEntry'));

        // Block 7: Entry Date (MM-DD-YYYY)
        setText('7 Entry Date', formatDate(getXMLValue(xmlDoc, 'EntryDate')));

        // Block 9: Mode of Transport
        setText('9 Mode of Transport', getXMLValue(xmlDoc, 'ModeTrans'));

        // Block 9: Importing Carrier
        setText('9 Importing Carrier', getXMLValue(xmlDoc, 'Carrier'));

        // Block 10: Country of Origin
        setText('10 Country of Origin', getXMLValue(xmlDoc, 'CntryOrig'));

        // Block 11: Import Date (MM-DD-YYYY)
        setText('11 Import Date', formatDate(getXMLValue(xmlDoc, 'ImpDate')));

        // Block 12: B/L or AWB Number (separate field)
        const mastBillNum = getXMLValue(xmlDoc, 'MastBillNum');
        setText('12 BL or AWB Number', mastBillNum);

        // Block 13: Manufacturer ID (in combined field name, but should be box 13 only)
        const mfgID = getXMLValue(xmlDoc, 'MfgID');
        setText('12 BL or AWB Number 13 Manufacturer ID', mfgID);

        // Block 14: Exporting Country
        setText('14 Exporting Country', getXMLValue(xmlDoc, 'ExpCntry'));

        // Block 15: Export Date (MM-DD-YYYY)
        setText('15 Export Date', formatDate(getXMLValue(xmlDoc, 'ExpDate')));

        // Block 16: I.T. Number
        setText('16 IT Number', getXMLValue(xmlDoc, 'ITNum'));

        // Block 17: I.T. Date
        setText('17 IT Date', getXMLValue(xmlDoc, 'ITDate'));

        // Block 18: Missing Docs
        setText('18 Missing Docs', getXMLValue(xmlDoc, 'MissingDocs'));

        // Block 19: Foreign Port of Lading
        setText('19 Foreign Port of Lading', getXMLValue(xmlDoc, 'PortLading'));

        // Block 20: U.S. Port of Unlading
        setText('20 US Port of Unlading', getXMLValue(xmlDoc, 'PortUnlading'));

        // Block 25: Location of Goods
        setText('25 Location of GoodsGO Number', getXMLValue(xmlDoc, 'LocNGoods'));

        // Block 26: Consignee Number
        setText('26 Consignee Number', getXMLValue(xmlDoc, 'UltConsNum'));

        // Block 27: Importer Number
        setText('27 Importer Number', getXMLValue(xmlDoc, 'ImpNum'));

        // Block 28: Reference Number (Shipper Ref)
        setText('28 Reference Number', getXMLValue(xmlDoc, 'ShipperRefNum'));

        // Block 29: Ultimate Consignee Name and Address
        setText('29 Ultimate Consignee Name', getXMLValue(xmlDoc, 'UltConsName'));
        setText('29 Ultimate Consignee Street', getXMLValue(xmlDoc, 'UltConsAddrLin1'));
        setText('29 Ultimate Consignee City', getXMLValue(xmlDoc, 'UltConsCity'));
        setText('29 Ultimate Consignee State', getXMLValue(xmlDoc, 'UltConsState'));
        setText('29 Ultimate Consignee Zipcode', getXMLValue(xmlDoc, 'UltConsZIP'));

        // Block 30: Importer of Record Name and Address
        setText('30 Importer Name', getXMLValue(xmlDoc, 'ImpName'));
        setText('30 Importer Street', getXMLValue(xmlDoc, 'ImpAddrLin1'));
        setText('30 Importert City', getXMLValue(xmlDoc, 'ImpCity'));
        setText('30 Importer State', getXMLValue(xmlDoc, 'ImpState'));
        setText('30 Importer Zipcode', getXMLValue(xmlDoc, 'ImpZIP'));

        // Block 36: Entered Value
        setText('A Entered Value B CHGS C Relationship 36Row1', getXMLValue(xmlDoc, 'InvValue'));

        // Block 37: HTSUS Rate (Total CVD)
        setText('A HTSUS Rate B ADCVD Rate C IRC Rate D Visa Number 37Row1', getXMLValue(xmlDoc, 'TotCVD'));

        // Block 38: Duty and IR Tax (Dollars/Cents)
        setText('Dollars CentsRow1', getXMLValue(xmlDoc, 'GrandTotal'));

        // Block 39: Total Entered Value
        setText('39 Total Entered Value', getXMLValue(xmlDoc, 'InvValue'));

        // Total Other Fees
        setText('Total Other Fees', getXMLValue(xmlDoc, 'TotFees'));
        setText('Other Fee Summary for Block 39', getXMLValue(xmlDoc, 'TotFees'));

        // Block 41: Duty
        setText('B Ascertained Duty 41 Duty', getXMLValue(xmlDoc, 'TotCVD'));

        // Block 42: Tax
        setText('C Ascertained Tax 42 Tax', getXMLValue(xmlDoc, 'GrandTotal'));

        // Block 43: Other (Total Add)
        setText('D Ascertained Other 43 Other', getXMLValue(xmlDoc, 'TotAdd'));

        // Block 44: Grand Total
        setText('E Ascertained Total 44 Total', getXMLValue(xmlDoc, 'GrandTotal'));

        // Block 45: Date - Use today's date
        const today = new Date();
        const todayFormatted = formatDate(today.toISOString());
        setText('45 Date', todayFormatted);

        // Block 47: Broker/Importer File Number
        setText('47 BrokerImporter File Number', getXMLValue(xmlDoc, 'ShipperRefNum'));

        // Block 1 (Line Items section - Only Line 1 data)
        const tarNums = getAllXMLValues(xmlDoc, 'TarNum');
        const descriptions = getAllXMLValues(xmlDoc, 'Description');
        const grossWts = getAllXMLValues(xmlDoc, 'GrossWt');
        const ciQtys = getAllXMLValues(xmlDoc, 'CI_Qty');
        const ciUOMs = getAllXMLValues(xmlDoc, 'CI_UOM');
        const mastBillNums = getAllXMLValues(xmlDoc, 'MastBillNum');
        const hsBillNums = getAllXMLValues(xmlDoc, 'HsBillNum');

        // Get vehicle information
        const vehicleInfo = getVehicleInfo(xmlDoc);

        // Only include Line 1 data (index 0)
        let lineItemsText = '';
        if (tarNums.length > 0) {
            lineItemsText += 'Line 1:\n';
            if (mastBillNums[0] || hsBillNums[0]) {
                lineItemsText += `  ${mastBillNums[0] || ''} ${hsBillNums[0] || ''}`.trim() + '\n';
            }
            if (ciQtys[0] || ciUOMs[0]) {
                lineItemsText += `  ${ciQtys[0] || ''} ${ciUOMs[0] || ''}`.trim() + '\n';
            }
            if (tarNums[0]) {
                lineItemsText += `  HTS: ${tarNums[0]}\n`;
            }

            // Add vehicle information after HTS code (year, make, model, and VIN on same line)
            if (vehicleInfo.year && vehicleInfo.make && vehicleInfo.model) {
                let vehicleLine = `  ${vehicleInfo.year} ${vehicleInfo.make} ${vehicleInfo.model}`;
                if (vehicleInfo.vin) {
                    vehicleLine += ` ${vehicleInfo.vin}`;
                }
                lineItemsText += vehicleLine + '\n';
            } else if (vehicleInfo.vin) {
                // If no year/make/model but VIN exists, show VIN only
                lineItemsText += `  VIN: ${vehicleInfo.vin}\n`;
            }

            if (descriptions[0]) {
                lineItemsText += `  ${descriptions[0]}\n`;
            }
            if (grossWts[0]) {
                lineItemsText += `  Gross Weight: ${grossWts[0]}\n`;
            }
        }

        setText('1', lineItemsText.trim());

        const filledPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, filledPdfBytes);

        console.log(`PDF saved to: ${outputPath}`);
        return outputPath;

    } catch (error) {
        console.error('Error filling PDF form:', error);
        throw error;
    }
}

module.exports = { fillForm7501PDF };
