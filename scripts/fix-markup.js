const fs = require('fs');
const html = fs.readFileSync('arsip/statis-lama/extracted-body.html', 'utf8');
const b64 = Buffer.from(html, 'utf8').toString('base64');
// Use a template literal with no interpolation
const ts = "export const sentraMarkup = atob(" + JSON.stringify(b64) + ");\n\nexport default sentraMarkup;";
fs.writeFileSync('src/components/sentra-markup.ts', ts, 'utf8');
console.log('File written, length:', ts.length);
console.log('First 100 chars:', ts.substring(0, 100));
