const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts } = require('pdf-lib');
const { DOMParser } = require('xmldom');

/**
 * EPA Form 3520-1 PDF Filler
 * Fills EPA Form 3520-1 (Declaration Form - Importation of Motor Vehicles)
 * using data from CustomsNow XML exports
 */

// Helper function to format dates as MM/DD/YYYY
function formatDate(dateString) {
  if (!dateString) return '';

  // Try parsing YYYY-MM-DD format
  const match = dateString.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[2]}/${match[3]}/${match[1]}`;
  }

  return dateString;
}

// Helper function to safely get XML value
function getXMLValue(xmlDoc, elementName) {
  const elements = xmlDoc.getElementsByTagName(elementName);
  for (let i = 0; i < elements.length; i++) {
    const text = elements[i].textContent?.trim() || '';
    if (text) return text;
  }
  return '';
}

// Helper function to get VIN
function getVIN(xmlDoc) {
  // Extract VIN from PGAIDNumber/IDNumber
  const pgaIdElements = xmlDoc.getElementsByTagName('PGAIDNumber');
  for (let i = 0; i < pgaIdElements.length; i++) {
    const idNumberEls = pgaIdElements[i].getElementsByTagName('IDNumber');
    if (idNumberEls.length > 0) {
      const idText = idNumberEls[0].textContent?.trim() || '';
      if (idText && idText.length > 10) {
        return idText;
      }
    }
  }

  // Fallback to VIN field if PGAIDNumber not found
  return getXMLValue(xmlDoc, 'VIN');
}

// Helper function to safely set text field
function safeSetTextField(form, fieldName, value, font) {
  try {
    const field = form.getTextField(fieldName);
    field.setText(String(value || ''));
    field.updateAppearances(font);
    console.log(`  ✓ ${fieldName}: ${value}`);
  } catch (e) {
    console.warn(`  ✗ Could not fill field "${fieldName}":`, e.message);
  }
}

/**
 * Main function to fill EPA Form 3520-1
 */
async function fillForm3520_1(xmlContent, outputPath) {
  try {
    console.log('Starting EPA Form 3520-1 PDF filling...');

    // Parse XML
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

    // Find template path
    const templatePaths = [
      path.join(__dirname, 'EPA_Form_3520-1.pdf'),
      path.join(process.cwd(), 'EPA_Form_3520-1.pdf'),
    ];

    let templatePath = null;
    for (const p of templatePaths) {
      if (fs.existsSync(p)) {
        templatePath = p;
        break;
      }
    }

    if (!templatePath) {
      throw new Error('EPA Form 3520-1 template not found');
    }

    console.log('Loading template from:', templatePath);

    // Load PDF template
    const templateBytes = fs.readFileSync(templatePath);
    const pdfDoc = await PDFDocument.load(templateBytes);
    const form = pdfDoc.getForm();

    // Embed font
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);

    console.log('\nExtracting data from XML...');

    // Extract data from XML per user specifications
    // Box 1: Port code
    const portCode = getXMLValue(xmlDoc, 'PortEntry');

    // Box 2: Entry date
    const entryDate = formatDate(getXMLValue(xmlDoc, 'EntryDate'));

    // Box 3: Customs entry number
    const entryNum = getXMLValue(xmlDoc, 'EntryNum');

    // Box 4: VIN
    const vin = getVIN(xmlDoc);

    // Box 5: Manufacture date (MM/YYYY format)
    const mfgMonth = getXMLValue(xmlDoc, 'MfgMonth');
    const mfgYear = getXMLValue(xmlDoc, 'MfgYear');
    const manufactureDate = (mfgMonth && mfgYear) ? `${mfgMonth}/${mfgYear}` : '';

    // Box 6: Manufacturer (TradeName)
    const manufacturer = getXMLValue(xmlDoc, 'TradeName');

    // Box 7: Model
    const model = getXMLValue(xmlDoc, 'Model');

    // Box 10, 11, 15: Ultimate Consignee information
    const ultConsName = getXMLValue(xmlDoc, 'UltConsName');
    const ultConsAddr = getXMLValue(xmlDoc, 'UltConsAddrLin1');
    const ultConsCity = getXMLValue(xmlDoc, 'UltConsCity');
    const ultConsState = getXMLValue(xmlDoc, 'UltConsState');
    const ultConsZip = getXMLValue(xmlDoc, 'UltConsZIP');

    // Box 14: Date (EntryDate)
    const box14Date = entryDate; // Same as Box 2

    console.log('\nFilling form fields...');

    // Fill basic fields (Boxes 1-7)
    safeSetTextField(form, 'PORT CODE', portCode, helvetica);
    safeSetTextField(form, 'ENTRY DATE', entryDate, helvetica);
    safeSetTextField(form, 'CUSTOMS ENTRY NUMBER', entryNum, helvetica);
    safeSetTextField(form, 'VIN', vin, helvetica);
    safeSetTextField(form, 'MANUFACTURE DATE', manufactureDate, helvetica);
    safeSetTextField(form, 'MAKE', manufacturer, helvetica);
    safeSetTextField(form, 'MODEL', model, helvetica);

    // Fill Box 10: Importer (Ultimate Consignee) - individual address fields
    console.log('\nFilling Box 10 (Importer) address fields:');
    safeSetTextField(form, 'IMPORTER NAME', ultConsName, helvetica);
    safeSetTextField(form, 'IMPORTER STREET', ultConsAddr, helvetica);
    safeSetTextField(form, 'IMPORTER CITY', ultConsCity, helvetica);
    safeSetTextField(form, 'IMPORTER STATE', ultConsState, helvetica);
    safeSetTextField(form, 'IMPORTER ZIPCODE', ultConsZip, helvetica);

    // Box 14: Fill ARRIVAL DATE field with entry date
    safeSetTextField(form, 'ARRIVAL DATE', box14Date, helvetica);

    // Determine import code based on OI_Desc
    const oiDesc = getXMLValue(xmlDoc, 'OI_Desc');
    let importCode = 'EE'; // Default to "identical" code

    if (oiDesc.includes('RETURNING U.S. SERVICE MEMBER')) {
      importCode = 'M'; // Miscellaneous exemption
    }

    console.log('\nChecking import code checkbox...');

    // Check appropriate import code checkbox
    const checkboxMap = {
      'B': 'Check Box2',
      'F': 'Check Box3',
      'EE': 'Check Box4',
      'FF': 'Check Box5',
      'M': 'Check Box6',
      'E': 'Check Box7',
    };

    if (checkboxMap[importCode]) {
      try {
        const checkbox = form.getCheckBox(checkboxMap[importCode]);
        checkbox.check();
        console.log(`  ✓ Checked box for import code: ${importCode}`);
      } catch (e) {
        console.warn(`  ✗ Could not check box for code ${importCode}:`, e.message);
      }
    }

    console.log('\nSaving filled PDF...');

    // Save the filled PDF
    const pdfBytes = await pdfDoc.save();
    fs.writeFileSync(outputPath, pdfBytes);

    console.log('✓ EPA Form 3520-1 PDF created successfully:', outputPath);
    console.log('\nNOTE: Boxes 11 (Owner) and 15 (Name, company and phone) do not have fillable fields in this PDF.');
    console.log('You will need to manually fill these boxes after the PDF is generated.');

    return { success: true, outputPath };

  } catch (error) {
    console.error('Error filling EPA Form 3520-1:', error);
    throw error;
  }
}

module.exports = { fillForm3520_1 };
