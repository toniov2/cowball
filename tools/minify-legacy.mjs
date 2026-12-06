// Minifies the classic game scripts (src/legacy -> src/legacy-min) to cut download + parse time.
// Run after editing anything in src/legacy:  node tools/minify-legacy.mjs
import { transform } from 'esbuild';
import fs from 'fs';
import path from 'path';
const src = path.resolve('src/legacy'), out = path.resolve('src/legacy-min');
fs.mkdirSync(out, { recursive: true });
let before = 0, after = 0;
for (const f of fs.readdirSync(src).filter(f => f.endsWith('.js'))) {
  const code = fs.readFileSync(path.join(src, f), 'utf8');
  if (f === 'three.min.js') { fs.writeFileSync(path.join(out, f), code); continue; }
  // script mode: top-level names stay intact (scripts share one global scope); inner scopes get mangled
  const r = await transform(code, { minify: true, target: 'es2020', legalComments: 'none', charset: 'utf8' });
  fs.writeFileSync(path.join(out, f), r.code);
  before += code.length; after += r.code.length;
  console.log(f, code.length, '->', r.code.length);
}
console.log('total', before, '->', after);
