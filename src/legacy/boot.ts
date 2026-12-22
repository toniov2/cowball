/* Boots Three.js and the bundled classic Cowball scripts in their original order. */
import threeSrc from '../legacy-min/three.min.js?raw';
import bundleSrc from '../legacy-min/cowball-bundle.js?raw';

type W = Window & { __cbErrors?: unknown[]; __cbLog?: (e: unknown) => void; __loadThree?: (cb: (ok: boolean) => void) => void };
const w = window as W;

w.__cbErrors = w.__cbErrors || [];
w.__cbLog = (err: unknown) => {
  try {
    const e = err as { stack?: string; message?: string } | null;
    w.__cbErrors!.push({ t: Date.now(), m: String((e && (e.stack || e.message)) || err).slice(0, 300) });
    if (w.__cbErrors!.length > 50) w.__cbErrors!.shift();
  } catch { /* noop */ }
};
// Three.js is bundled, so it is always "loaded".
w.__loadThree = (cb) => cb(!!(window as unknown as { THREE?: unknown }).THREE);

function run(name: string, code: string): void {
  const s = document.createElement('script');
  s.text = code + '\n//# sourceURL=cowball/' + name;
  document.head.appendChild(s);
  s.remove();
}

run('three.js', threeSrc);
run('bundle.js', bundleSrc);
