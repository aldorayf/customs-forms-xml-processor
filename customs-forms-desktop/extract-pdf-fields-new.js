const fs = require('fs');
const { PDFDocument } = require('pdf-lib');

async function extractPDFFields(pdfPath) {
    try {
        const pdfBytes = fs.readFileSync(pdfPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();
        const fields = form.getFields();

        console.log(`\nFound ${fields.length} form fields in the PDF:\n`);

        if (fields.length === 0) {
            console.log('WARNING: No form fields found! This PDF may not be fillable.');
            console.log('Checking if it has AcroForm...');
            console.log('Number of pages:', pdfDoc.getPageCount());
        } else {
            console.log('Field Name | Field Type');
            console.log('-'.repeat(80));

            fields.forEach(field => {
                const name = field.getName();
                const type = field.constructor.name;
                console.log(`${name} | ${type}`);
            });
        }

    } catch (error) {
        console.error('Error extracting PDF fields:', error);
    }
}

const pdfPath = '/mnt/c/users/aldof/.cursor/awis_reg_doc_app/customs-forms-desktop/CBP_Form_7501.pdf';
extractPDFFields(pdfPath);
