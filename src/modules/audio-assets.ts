import { clamp } from './shared';

export interface CowballAssetAudioApi {
  playTrack: (mode: string, trackId: string, onFailure?: () => void) => boolean;
  stopTrack: (fadeMs?: number) => void;
  playSfx: (name: string, strength?: number, setting?: string, fallback?: (() => void) | null) => boolean;
  stopSfx: (name: string) => void;
  crowd: (level?: number) => void;
  cheer: (level?: number) => void;
  updateVolumes: () => void;
  active: () => boolean;
  isTrack: (id: string) => boolean;
  preloadCoreSfx: () => void;
}
type TrackAudio = HTMLAudioElement & { _cowballTrackId?: string; _cowballFadeLevel?: number; _cowballFadeTimer?: number };

const MUSIC_FILES: Record<string, string> = {
  pasture: 'pasture.mp3', moo: 'moo-groove.mp3', sunset: 'sunset.mp3', cup: 'cup-march.mp3',
  grand: 'grand-finale.mp3', rush: 'rush.mp3', ceremonyOpen: 'ceremony-opening.mp3', ceremonyClose: 'ceremony-closing.mp3',
};
const CORE_SFX_FILES: Record<string, string> = {
  'ball-impact': 'ball-impact.mp3', 'ball-pass': 'ball-pass.mp3', 'net-hit': 'net-hit.mp3', 'referee-whistle': 'referee-whistle.mp3',
  'crowd-cheer': 'crowd-cheer.mp3', 'ui-click': 'ui-click.mp3', 'cow-moo': 'cow-moo.mp3', 'goal-fanfare': 'goal-fanfare.mp3',
};
const EXTRA_SFX_LIST = ['ball-bounce', 'post-hit', 'glove-save', 'tackle', 'card-flick', 'whistle-triple', 'coin-toss', 'pa-chime', 'tunnel-steps', 'drumroll', 'cymbal-crash', 'fireworks-launch', 'fireworks-burst', 'confetti-cannon', 'pyro-flame', 'trophy-lift', 'trophy-reveal', 'stadium-horn', 'crowd-roar-big', 'crowd-gasp', 'crowd-boo', 'crowd-applause', 'crowd-chant'];
const ALL_SFX_FILES: Record<string, string> = { ...CORE_SFX_FILES, ...Object.fromEntries(EXTRA_SFX_LIST.map((k) => [k, `${k}.mp3`])) };
const AVAILABLE_AUDIO_FILES = new Set<string>();

export function registerAvailableAudioFiles(files: Iterable<string>): void {
  for (const f of files) if (f) AVAILABLE_AUDIO_FILES.add(String(f));
}

export function createCowballAssetAudio(getSettings: () => Record<string, unknown>): CowballAssetAudioApi {
  let currentMusic: TrackAudio | null = null, retiringMusic: TrackAudio | null = null, crowdLoop: HTMLAudioElement | null = null;
  let currentMusicPath = '', currentMusicId = '', preloaded = false;
  const clipPools: Record<string, HTMLAudioElement[]> = Object.create(null), clipIndex: Record<string, number> = Object.create(null);

  const url = (name: string) => new URL('assets/audio/' + name, document.baseURI).href;
  const nvol = (key: string, fb = 70) => { const v = Number(getSettings()[key]); return clamp((Number.isFinite(v) ? v : fb) / 100, 0, 1); };
  const master = () => nvol('vMaster', 80);
  const musicVol = () => clamp(master() * nvol('vMusic', 55) * 0.92, 0, 1);
  const resetAudio = (a: HTMLAudioElement) => { try { a.pause(); a.currentTime = 0; } catch {} };

  function applyTrackVolume(a: TrackAudio | null): void {
    if (!a) return;
    const fade = typeof a._cowballFadeLevel === 'number' && Number.isFinite(a._cowballFadeLevel) ? a._cowballFadeLevel : 1;
    try { a.volume = clamp(musicVol() * fade, 0, 1); } catch {}
  }

  function updateVolumes(): void {
    applyTrackVolume(currentMusic);
    applyTrackVolume(retiringMusic);
    if (crowdLoop) crowdLoop.volume = getSettings().stadiumSound ? clamp(master() * nvol('vCrowd', 60) * Number(crowdLoop.dataset.level || 0) * 0.78, 0, 1) : 0;
  }

  function disposeTrack(a: TrackAudio | null): void {
    if (!a) return;
    if (a._cowballFadeTimer) { clearInterval(a._cowballFadeTimer); a._cowballFadeTimer = 0; }
    resetAudio(a);
  }

  function fadeTrack(a: TrackAudio | null, target: number, duration: number, done?: () => void): void {
    if (!a) return void done?.();
    if (a._cowballFadeTimer) { clearInterval(a._cowballFadeTimer); a._cowballFadeTimer = 0; }
    const start = typeof a._cowballFadeLevel === 'number' && Number.isFinite(a._cowballFadeLevel) ? a._cowballFadeLevel : 1;
    const t0 = performance.now(), span = Math.max(0, Number(duration) || 0);
    if (span <= 0) { a._cowballFadeLevel = target; applyTrackVolume(a); return void done?.(); }
    a._cowballFadeTimer = window.setInterval(() => {
      const p = clamp((performance.now() - t0) / span, 0, 1);
      a._cowballFadeLevel = start + (target - start) * p * p * (3 - 2 * p);
      applyTrackVolume(a);
      if (p >= 1) { clearInterval(a._cowballFadeTimer); a._cowballFadeTimer = 0; a._cowballFadeLevel = target; applyTrackVolume(a); done?.(); }
    }, 20);
  }

  function stopTrack(fadeMs = 0): void {
    if (retiringMusic) { disposeTrack(retiringMusic); retiringMusic = null; }
    const prev = currentMusic;
    currentMusic = null; currentMusicPath = ''; currentMusicId = '';
    if (!prev) return;
    if (fadeMs > 0) { retiringMusic = prev; fadeTrack(prev, 0, fadeMs, () => { disposeTrack(prev); if (retiringMusic === prev) retiringMusic = null; }); }
    else disposeTrack(prev);
  }

  function playTrack(_mode: string, trackId: string, onFailure?: () => void): boolean {
    const file = MUSIC_FILES[trackId];
    if (!file || !AVAILABLE_AUDIO_FILES.has(file)) { onFailure?.(); return false; }
    const path = url(file);
    if (currentMusicPath === path && currentMusic) {
      updateVolumes();
      if (currentMusic.paused) {
        const a = currentMusic; a._cowballFadeLevel = 0;
        const p = a.play();
        if (p?.then) p.then(() => { if (currentMusic === a) fadeTrack(a, 1, 420); }).catch(() => { if (currentMusic === a) { stopTrack(); onFailure?.(); } });
        else fadeTrack(a, 1, 420);
      }
      return true;
    }
    stopTrack(560);
    currentMusicId = trackId; currentMusicPath = path;
    try {
      const a = new Audio(path) as TrackAudio;
      a.preload = 'auto'; a.loop = true; a.volume = 0; (a as unknown as { playsInline?: boolean }).playsInline = true;
      a._cowballTrackId = trackId; a._cowballFadeLevel = 0; currentMusic = a;
      const fail = () => { if (currentMusic === a) { stopTrack(); onFailure?.(); } };
      a.addEventListener('error', fail, { once: true });
      const p = a.play();
      if (p?.then) p.then(() => { if (currentMusic === a) fadeTrack(a, 1, 720); }).catch(fail);
      else fadeTrack(a, 1, 720);
      return true;
    } catch { stopTrack(); onFailure?.(); return false; }
  }

  const ensurePool = (name: string, file: string) =>
    clipPools[name] || (clipIndex[name] = 0, clipPools[name] = Array.from({ length: 3 }, () => Object.assign(new Audio(url(file)), { preload: 'auto' })));

  function playSfx(name: string, strength = 1, setting = 'vSfx', fallback: (() => void) | null = null): boolean {
    const file = ALL_SFX_FILES[name];
    if (!file || !AVAILABLE_AUDIO_FILES.has(file)) { fallback?.(); return false; }
    const volume = clamp(master() * nvol(setting, setting === 'vBall' ? 80 : 85) * Number(strength || 0), 0, 1);
    if (volume <= 0.002) return true;
    try {
      const pool = ensurePool(name, file), a = pool[clipIndex[name]++ % pool.length];
      a.volume = volume;
      try { a.currentTime = 0; } catch {}
      let failed = false;
      const fail = () => {
        if (failed) return;
        failed = true;
        a.onerror = null;
        fallback?.();
      };
      a.onerror = fail;
      a.play()?.catch(fail);
      return true;
    } catch { fallback?.(); return false; }
  }

  const stopSfx = (name: string) => clipPools[name]?.forEach(resetAudio);

  function crowd(level = 0): void {
    if (!AVAILABLE_AUDIO_FILES.has('stadium-ambience.mp3')) return;
    const lvl = getSettings().stadiumSound ? clamp(Number(level) || 0, 0, 1) : 0;
    if (!crowdLoop) {
      try { crowdLoop = Object.assign(new Audio(url('stadium-ambience.mp3')), { loop: true, preload: 'auto', volume: 0 }); crowdLoop.dataset.level = '0'; }
      catch { return; }
    }
    crowdLoop.dataset.level = String(lvl);
    updateVolumes();
    if (lvl < 0.015) { try { crowdLoop.pause(); } catch {} return; }
    if (crowdLoop.paused) crowdLoop.play()?.catch(() => {});
  }

  function cheer(level = 0.5): void {
    if (!getSettings().stadiumSound) return;
    const l = clamp(Number(level) || 0.5, 0.2, 1);
    playSfx(l >= 0.85 ? 'crowd-roar-big' : 'crowd-cheer', l >= 0.85 ? l * 0.9 : l, 'vCrowd');
  }

  function preloadCoreSfx(): void {
    if (preloaded || AVAILABLE_AUDIO_FILES.size === 0) return;
    preloaded = true;
    try { Object.entries(CORE_SFX_FILES).forEach(([name, file]) => { if (AVAILABLE_AUDIO_FILES.has(file)) ensurePool(name, file); }); } catch {}
  }

  return {
    playTrack, stopTrack, playSfx, stopSfx, crowd, cheer, updateVolumes, preloadCoreSfx,
    active: () => !!currentMusic && !currentMusic.paused,
    isTrack: (id: string) => !!currentMusic && !currentMusic.paused && currentMusicId === id,
  };
}
