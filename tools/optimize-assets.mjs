// One-off asset pipeline: PNG textures -> WebP (smaller bundle, faster decode, less VRAM pressure)
// and selection of short SFX that are embedded into the single-file build.
// usage: node tools/optimize-assets.mjs <path-to-original-cowball-repo>
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
const repo = process.argv[2] || '/tmp/cowball';
const out = path.resolve('src/assets/tex');
fs.mkdirSync(out, { recursive: true });
const DATA = /bump|pitch-wear|pitch-track/;      // data-like maps: higher quality
for (const f of fs.readdirSync(path.join(repo, 'assets/textures'))) {
  const name = f.replace(/\.png$/, '');
  const q = DATA.test(name) ? 92 : name === 'grass-field' ? 80 : 84;
  const img = sharp(path.join(repo, 'assets/textures', f));
  const info = await img.webp({ quality: q, effort: 5, alphaQuality: 95 }).toFile(path.join(out, name + '.webp'));
  console.log(name, info.size);
}
const aOut = path.resolve('src/assets/audio');
fs.mkdirSync(aOut, { recursive: true });
let total = 0;
for (const f of fs.readdirSync(path.join(repo, 'assets/audio'))) {
  const s = fs.statSync(path.join(repo, 'assets/audio', f)).size;
  if (s <= 90000) { fs.copyFileSync(path.join(repo, 'assets/audio', f), path.join(aOut, f)); total += s; }
}
console.log('inline audio bytes', total);
