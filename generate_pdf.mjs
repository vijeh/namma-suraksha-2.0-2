import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = __dirname;
const outputFile = path.join(rootDir, 'Namma_Suraksha_2.0_Full_Code.pdf');

// List of folders to browse (relative to root)
const folders = [
    'backend/src',
    'frontend/src',
];
const rootFiles = [
    'package.json',
    'backend/package.json',
    'frontend/package.json',
    'frontend/index.html',
    'frontend/vite.config.js'
];

const extensions = ['.js', '.jsx', '.css', '.html', '.json', '.md'];
const excludeDirs = ['node_modules', 'dist', '.git', 'build', 'uploads'];

function getAllFiles(dirPath, arrayOfFiles) {
    const files = fs.readdirSync(dirPath);
    arrayOfFiles = arrayOfFiles || [];

    files.forEach(function (file) {
        const fullPath = path.join(dirPath, file);
        const relPath = path.relative(rootDir, fullPath);

        if (fs.statSync(fullPath).isDirectory()) {
            if (!excludeDirs.some(ex => relPath.includes(ex))) {
                getAllFiles(fullPath, arrayOfFiles);
            }
        } else {
            if (extensions.includes(path.extname(file)) && !relPath.includes('package-lock.json')) {
                arrayOfFiles.push(fullPath);
            }
        }
    });

    return arrayOfFiles;
}

async function createPDF() {
    const doc = new PDFDocument({
        margin: 40,
        size: 'A4',
        info: {
            Title: 'Namma Suraksha 2.0 Full Codebase',
            Author: 'Antigravity AI',
        }
    });

    const stream = fs.createWriteStream(outputFile);
    doc.pipe(stream);

    // Title Page
    doc.fontSize(28).fillColor('#00ff88').text('NAMMA SURAKSHA 2.0', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(16).fillColor('#ffffff').text('Full Project Codebase Snapshot', { align: 'center' });
    doc.moveDown(2);
    doc.fontSize(12).fillColor('#aaaaaa').text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });
    doc.text(`Root: ${rootDir}`, { align: 'center' });
    doc.moveDown(4);

    // Summary Table
    doc.fontSize(18).fillColor('#00ff88').text('Project Overview', { underline: true });
    doc.moveDown();
    doc.fontSize(12).fillColor('#ffffff').text('Namma Suraksha 2.0 is a desktop-first civic safety platform for Bengaluru, featuring AI-powered predictive safety, real-time emergency coordination, and a community response network.');
    doc.moveDown();

    const allFiles = [];
    rootFiles.forEach(rf => {
        const p = path.join(rootDir, rf);
        if (fs.existsSync(p)) allFiles.push(p);
    });
    folders.forEach(f => {
        const p = path.join(rootDir, f);
        if (fs.existsSync(p)) getAllFiles(p, allFiles);
    });

    doc.text(`Total Files: ${allFiles.length}`);
    doc.moveDown(2);

    // Table of Contents
    doc.addPage();
    doc.fontSize(20).fillColor('#00ff88').text('Table of Contents', { underline: true });
    doc.moveDown();
    allFiles.forEach((file, idx) => {
        const rel = path.relative(rootDir, file);
        doc.fontSize(10).fillColor('#ffffff').text(`${idx + 1}. ${rel}`);
    });

    // Code Content
    for (const file of allFiles) {
        const rel = path.relative(rootDir, file);
        const content = fs.readFileSync(file, 'utf8');

        doc.addPage();
        // Header
        doc.fontSize(14).fillColor('#00ff88').text(rel, { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(8).fillColor('#666666').text('─'.repeat(80));
        doc.moveDown(1);

        // Code
        doc.font('Courier').fontSize(8).fillColor('#eeeeee').text(content, {
            columns: 1,
            height: 700,
            ellipsis: true
        });
    }

    doc.end();

    return new Promise((resolve) => {
        stream.on('finish', () => resolve(outputFile));
    });
}

createPDF().then(file => {
    console.log(`PDF successfully created at: ${file}`);
}).catch(err => {
    console.error('Error creating PDF:', err);
});
