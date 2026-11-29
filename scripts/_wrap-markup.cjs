const fs = require('fs');
let text = fs.readFileSync('src/components/sentra-markup.ts', 'utf8');
if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
const prefix = 'export default String.raw';
if (text.startsWith(prefix)) {
    text = text.slice(prefix.length);
    if (text.startsWith('`')) text = text.slice(1);
    text = text.replace(/`?\s*;?\s*$/, '');
}
const out = 'export default String.raw`' + text + '`;\n';
fs.writeFileSync('src/components/sentra-markup.ts', out, 'utf8');
console.log('done, size:', out.length);
const verify = fs.readFileSync('src/components/sentra-markup.ts', 'utf8');
console.log('starts with:', verify.slice(0, 40));
console.log('ends with:', verify.slice(-20));