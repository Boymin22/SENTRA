const fs = require('fs');
const html = fs.readFileSync('arsip/statis-lama/extracted-body.html', 'utf8');
const b64 = Buffer.from(html, 'utf8').toString('base64');
const ts = "export const sentraMarkup = atob('" + b64 + "');\n\nexport default sentraMarkup;";
fs.writeFileSync('src/components/sentra-markup.ts', ts, 'utf8');
console.log('sentra-markup.ts restored, length:', ts.length);
