const fs = require('fs');
const { PDFDocument } = require('pdf-lib');

(async () => {
    const pdfPath = 'CBP_Form_3461.pdf';
    if (!fs.existsSync(pdfPath)) {
        console.log('PDF not found at', pdfPath);
        return;
    }

    const pdfBytes = fs.readFileSync(pdfPath);
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    console.log('Manufacturer-related PDF Form Fields:');
    console.log('======================================');
    fields.forEach(field => {
        const name = field.getName();
        if (name.toLowerCase().includes('manufacturer') || name.includes('20 M')) {
            console.log(name);
        }
    });
})();
