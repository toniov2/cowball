// Minifies classic game scripts (src/legacy -> src/legacy-min) into a single game bundle + three.min.js.
// Run after editing anything in src/legacy:  node tools/minify-legacy.mjs
import { transform } from 'esbuild';
import fs from 'fs';
import path from 'path';

const src = path.resolve('src/legacy'), out = path.resolve('src/legacy-min');
fs.mkdirSync(out, { recursive: true });

// Safely strip GLSL comments and collapse whitespace inside plain vertexShader/fragmentShader template literals.
function minifyGlsl(code) {
  return code.replace(/((?:vertexShader|fragmentShader)\s*:\s*`)([\s\S]*?)(`)/g, (full, pre, body, post) => {
    if (body.includes('${')) return full;
    const min = body
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')
      .split('\n')
      .map(l => l.trim().replace(/\s+/g, ' '))
      .filter(Boolean)
      .join('\n');
    return pre + min + post;
  });
}

const coreDir = path.join(src, 'core');
const coreFiles = fs
  .readdirSync(coreDir)
  .filter(f => f.endsWith('.js'))
  .sort()
  .map(f => path.join('core', f));

const ORDER = [
  'cowball-physics.js',
  'cowball-ai.js',
  'cowball-rosters.js',
  { group: coreFiles },
  'cowball-v44-navigation.js',
  'cowball-v45-lab.js',
  'cowball-v49-ceremony.js',
  'cowball-v50-a11y.js',
];

fs.writeFileSync(path.join(out, 'three.min.js'), fs.readFileSync(path.join(src, 'three.min.js'), 'utf8'));

let before = 0;
const parts = ORDER.map(entry => {
  if (typeof entry === 'object' && entry.group) {
    const joined = entry.group
      .map(f => {
        const raw = fs.readFileSync(path.join(src, f), 'utf8');
        before += Buffer.byteLength(raw, 'utf8');
        return raw;
      })
      .join('\n');
    return minifyGlsl(joined);
  }
  const raw = fs.readFileSync(path.join(src, entry), 'utf8');
  before += Buffer.byteLength(raw, 'utf8');
  return minifyGlsl(raw);
});

const combined = parts.join('\n;\n');
const r = await transform(combined, {
  minify: true,
  target: 'es2020',
  legalComments: 'none',
  charset: 'utf8',
});

// Clean obsolete per-script minified outputs (keep only three.min.js & cowball-bundle.js).
for (const f of fs.readdirSync(out)) {
  if (f !== 'three.min.js' && f !== 'cowball-bundle.js' && f.endsWith('.js')) {
    fs.unlinkSync(path.join(out, f));
  }
}

fs.writeFileSync(path.join(out, 'cowball-bundle.js'), r.code);
const after = Buffer.byteLength(r.code, 'utf8');
console.log('cowball-bundle.js:', before, '->', after, `(${((1 - after / before) * 100).toFixed(1)}% smaller)`);

