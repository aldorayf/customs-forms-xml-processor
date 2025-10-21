const fs = require('fs');
const path = require('path');
const { DOMParser } = require('xmldom');
const { fillForm7501PDF } = require('./form-7501-pdf-filler');

async function testPDFFill() {
    try {
        const xmlPath = '/mnt/c/Users/aldof/.cursor/awis_doc_app/xml/Entry 1092822-4 JP20496806 2020_08_01.xml';

        console.log(`Testing with: ${xmlPath}`);

        if (!fs.existsSync(xmlPath)) {
            console.error('XML file not found');
            return;
        }

        const xmlContent = fs.readFileSync(xmlPath, 'utf-8');

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlContent, 'text/xml');

        const outputPath = '/mnt/c/users/aldof/.cursor/awis_reg_doc_app/customs-forms-desktop/TEST_Form_7501.pdf';

        console.log('Filling PDF form...');
        await fillForm7501PDF(xmlDoc, outputPath);

        console.log('\nPDF successfully created!');
        console.log(`Output: ${outputPath}`);

    } catch (error) {
        console.error('Test failed:', error);
        console.error(error.stack);
    }
}

testPDFFill();
