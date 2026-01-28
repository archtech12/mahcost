const { generatePDF } = require('../utils/pdfGenerator');
const { stringify } = require('csv-stringify/sync');
const { parse } = require('csv-parse/sync');
const fs = require('fs');
const path = require('path');

const runTests = async () => {
    console.log('--- STARTING VERIFICATION ---');

    // 1. Test CSV Stringify
    console.log('Testing CSV Export...');
    const data = [{ name: 'John', age: 20 }, { name: 'Jane', age: 22 }];
    try {
        const output = stringify(data, { header: true });
        if (output.includes('John') && output.includes('name,age')) {
            console.log('✅ CSV Export Logic Passed');
        } else {
            console.error('❌ CSV Export Logic Failed');
        }
    } catch (e) {
        console.error('❌ CSV Export Exception:', e);
    }

    // 2. Test CSV Parse
    console.log('Testing CSV Import...');
    const csvInput = 'name,age\nAlice,25\nBob,30';
    try {
        const parsed = parse(csvInput, { columns: true });
        if (parsed.length === 2 && parsed[0].name === 'Alice') {
            console.log('✅ CSV Import Logic Passed');
        } else {
            console.error('❌ CSV Import Logic Failed');
        }
    } catch (e) {
        console.error('❌ CSV Import Exception:', e);
    }

    // 3. Test PDF Generation
    console.log('Testing PDF Generation...');
    const templateData = {
        surname: 'TEST',
        name: 'TEST USER',
        address: 'Test Address',
        phone: '1234567890',
        program: 'Test Program',
        date: '27 January 2026',
        refNo: 'TEST/001',
        year: '2026',
        academicSession: '2026/2027'
    };
    try {
        const buffer = await generatePDF('admission_letter', templateData);
        if (Buffer.isBuffer(buffer) && buffer.length > 0) {
            console.log('✅ PDF Generation Logic Passed (PDF buffer generated)');
        } else {
            console.error('❌ PDF Generation Failed: Empty or invalid buffer');
        }
    } catch (e) {
        console.error('❌ PDF Generation Exception:', e);
    }

    console.log('--- VERIFICATION COMPLETE ---');
};

runTests();
