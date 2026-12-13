import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'cloudflare-dist');

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const includeTop = ['index.html', 'index.css', '_headers', 'Bo_Bieu_Mau_Bao_Cao_VPS_Gui_Don_Vi.zip'];
const includeDirs = ['css', 'js', 'data', 'Bo_Bieu_Mau_Bao_Cao_VPS_Gui_Don_Vi'];

let count = 0;
function copyRecursive(src, dest) {
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
        fs.mkdirSync(dest, { recursive: true });
        for (const entry of fs.readdirSync(src)) {
            copyRecursive(path.join(src, entry), path.join(dest, entry));
        }
    } else {
        fs.copyFileSync(src, dest);
        count++;
    }
}

for (const f of includeTop) {
    const src = path.join(ROOT, f);
    if (fs.existsSync(src)) copyRecursive(src, path.join(DIST, f));
}
for (const d of includeDirs) {
    const src = path.join(ROOT, d);
    if (fs.existsSync(src)) copyRecursive(src, path.join(DIST, d));
}

console.log(`Built cloudflare-dist/ with ${count} public files.`);
