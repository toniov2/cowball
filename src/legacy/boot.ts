/* Boots the classic (non-module) Cowball scripts in their original order.
 * They share one global lexical scope, exactly like separate <script> tags did. */
import threeSrc from '../legacy-min/three.min.js?raw';
import physicsSrc from '../legacy-min/cowball-physics.js?raw';
import aiSrc from '../legacy-min/cowball-ai.js?raw';
import rostersSrc from '../legacy-min/cowball-rosters.js?raw';
import gfx68Src from '../legacy-min/cowball-v68-gfx.js?raw';
import coreSrc from '../legacy-min/cowball-core.js?raw';
import fxSrc from '../legacy-min/ui-effects.js?raw';
import navSrc from '../legacy-min/cowball-v44-navigation.js?raw';
import labSrc from '../legacy-min/cowball-v45-lab.js?raw';
import ceremonySrc from '../legacy-min/cowball-v49-ceremony.js?raw';
import a11ySrc from '../legacy-min/cowball-v50-a11y.js?raw';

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
run('physics.js', physicsSrc);
run('ai.js', aiSrc);
run('rosters.js', rostersSrc);
run('v68-gfx.js', gfx68Src);
run('core.js', coreSrc);
run('ui-effects.js', fxSrc);
run('v44-navigation.js', navSrc);
run('v45-lab.js', labSrc);
run('v49-ceremony.js', ceremonySrc);
run('v50-a11y.js', a11ySrc);
