// node tools/check_syntax.js : syntax-checks every .js file in root, js/, and server/ (no dependencies).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dirs = ['', 'js', 'server'];
let bad = 0;

for (const relDir of dirs) {
  const fullDir = path.join(rootDir, relDir);
  if (!fs.existsSync(fullDir)) continue;
  for (const f of fs.readdirSync(fullDir).filter((name) => name.endsWith('.js'))) {
    const relPath = relDir ? path.join(relDir, f) : f;
    const r = spawnSync(process.execPath, ['--check', path.join(rootDir, relPath)], { encoding: 'utf8' });
    if (r.status !== 0) {
      bad++;
      console.error('FAIL ' + relPath + '\n' + r.stderr);
    } else {
      console.log('ok   ' + relPath);
    }
  }
}
process.exit(bad ? 1 : 0);
