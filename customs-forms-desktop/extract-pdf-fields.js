const fs = require('fs');
const { PDFDocument } = require('pdf-lib');

async function extractPDFFields(pdfPath) {
    try {
        const pdfBytes = fs.readFileSync(pdfPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const form = pdfDoc.getForm();
        const fields = form.getFields();

        console.log(`\nFound ${fields.length} form fields in the PDF:\n`);
        console.log('Field Name | Field Type');
        console.log('-'.repeat(80));

        fields.forEach(field => {
            const name = field.getName();
            const type = field.constructor.name;
            console.log(`${name} | ${type}`);
        });

        const fieldNames = fields.map(f => f.getName());
        fs.writeFileSync(
            '/mnt/c/users/aldof/.cursor/awis_reg_doc_app/customs-forms-desktop/pdf-field-names.json',
            JSON.stringify(fieldNames, null, 2)
        );
        console.log('\nField names saved to pdf-field-names.json');

    } catch (error) {
        console.error('Error extracting PDF fields:', error);
    }
}

const pdfPath = '/mnt/c/Users/aldof/Downloads/CBP_Form_7501.pdf';
extractPDFFields(pdfPath);
