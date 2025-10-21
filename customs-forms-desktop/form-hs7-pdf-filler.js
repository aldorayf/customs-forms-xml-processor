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

function getVehicleInfo(xmlDoc) {
    // Get VIN from PGAIDNumber/IDNumber specifically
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

async function fillFormHS7PDF(xmlDoc, outputPath) {
    try {
        const path = require('path');
        const os = require('os');

        // Use Windows path format - check multiple possible locations
        let templatePath;
        const possiblePaths = [
            path.join(__dirname, 'CBP_Form_HS7.pdf'),
            path.join(os.homedir(), 'Downloads', 'HS-7.pdf'),
            'C:\\Users\\aldof\\Downloads\\HS-7.pdf'
        ];

        for (const testPath of possiblePaths) {
            if (fs.existsSync(testPath)) {
                templatePath = testPath;
                console.log('Found PDF template at:', templatePath);
                break;
            }
        }

        if (!templatePath) {
            throw new Error('CBP Form HS-7 PDF template not found. Please place HS-7.pdf in the app directory or Downloads folder.');
        }

        const pdfBytes = fs.readFileSync(templatePath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();

        // Embed Helvetica font for consistent sizing
        const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

        // Helper function that includes font
        const setText = (fieldName, value) => safeSetText(form, fieldName, value, 8, helveticaFont);

        // Get vehicle information
        const vehicleInfo = getVehicleInfo(xmlDoc);
        const mfgYear = getXMLValue(xmlDoc, 'MfgYear');
        const tradeName = getXMLValue(xmlDoc, 'TradeName');

        // PORT OF ENTRY
        setText('PORT OF ENTRY', getXMLValue(xmlDoc, 'PortEntry'));

        // CUSTOMS PORT CODE
        setText('CUSTOMS PORT CODE', getXMLValue(xmlDoc, 'PortEntry'));

        // CUSTOMS ENTRY NO
        setText('CUSTOMS ENTRY NO', getXMLValue(xmlDoc, 'EntryNum'));

        // ENTRY DATE
        setText('ENTRY DATE', formatDate(getXMLValue(xmlDoc, 'EntryDate')));

        // MAKE OF VEHICLE - Use vehicle make from OI_Desc
        setText('MAKE OF VEHICLE', vehicleInfo.make);

        // MODEL - Use vehicle model from OI_Desc
        setText('MODEL', vehicleInfo.model);

        // YEAR - Use MfgYear from XML
        setText('YEAR', mfgYear);

        // VIN - Use VIN from PGAIDNumber/IDNumber
        setText('VIN', vehicleInfo.vin);

        // DESCRIPTION OF MERCHANDISE - Format: MfgYear TradeName Model
        const description = `${mfgYear} ${tradeName || vehicleInfo.make} ${vehicleInfo.model}`.trim();
        setText('DESCRIPTION OF MERCHANDISE', description);

        // DATE SIGNED - Use EstDateArrvl (if field exists)
        try {
            const dateSignedField = form.getTextField('DATE SIGNED');
            dateSignedField.setText(formatDate(getXMLValue(xmlDoc, 'EstDateArrvl')));
        } catch (e) {
            console.log('DATE SIGNED field not found in PDF - this field may need to be added to the template');
        }

        const filledPdfBytes = await pdfDoc.save();
        fs.writeFileSync(outputPath, filledPdfBytes);

        console.log(`PDF saved to: ${outputPath}`);
        return outputPath;

    } catch (error) {
        console.error('Error filling PDF form:', error);
        throw error;
    }
}

module.exports = { fillFormHS7PDF };
