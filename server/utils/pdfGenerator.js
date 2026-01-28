const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');

/**
 * Generate PDF from EJS template
 * @param {string} templateName - Name of the template file in templates directory
 * @param {object} data - Data to inject into template
 * @returns {Promise<Buffer>} - PDF buffer
 */
const generatePDF = async (templateName, data) => {
    try {
        const templatePath = path.join(__dirname, '../templates', `${templateName}.ejs`);
        const template = fs.readFileSync(templatePath, 'utf8');

        // Compile template
        const html = ejs.render(template, data);

        // Launch browser
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'] // Important for some environments
        });

        const page = await browser.newPage();

        // Set content
        await page.setContent(html, {
            waitUntil: 'networkidle0'
        });

        // Generate PDF
        const pdfBuffer = await page.pdf({
            format: 'A4',
            printBackground: true,
            margin: {
                top: '20px',
                bottom: '20px',
                left: '20px',
                right: '20px'
            }
        });

        await browser.close();

        return pdfBuffer;
    } catch (error) {
        console.error('PDF Generation Error:', error);
        throw error;
    }
};

module.exports = {
    generatePDF
};
