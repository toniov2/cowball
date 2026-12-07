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

type TrackAudio = HTMLAudioElement & {
  _cowballTrackId?: string;
  _cowballFadeLevel?: number;
  _cowballFadeTimer?: number;
};

const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

const MUSIC_FILES: Record<string, string> = {
  pasture: 'pasture.mp3',
  moo: 'moo-groove.mp3',
  sunset: 'sunset.mp3',
  cup: 'cup-march.mp3',
  grand: 'grand-finale.mp3',
  rush: 'rush.mp3',
  ceremonyOpen: 'ceremony-opening.mp3',
  ceremonyClose: 'ceremony-closing.mp3',
};

const CORE_SFX_FILES: Record<string, string> = {
  'ball-impact': 'ball-impact.mp3',
  'ball-pass': 'ball-pass.mp3',
  'net-hit': 'net-hit.mp3',
  'referee-whistle': 'referee-whistle.mp3',
  'crowd-cheer': 'crowd-cheer.mp3',
  'ui-click': 'ui-click.mp3',
  'cow-moo': 'cow-moo.mp3',
  'goal-fanfare': 'goal-fanfare.mp3',
};

const EXTRA_SFX_FILES: Record<string, string> = {
  'ball-bounce': 'ball-bounce.mp3',
  'post-hit': 'post-hit.mp3',
  'glove-save': 'glove-save.mp3',
  tackle: 'tackle.mp3',
  'card-flick': 'card-flick.mp3',
  'whistle-triple': 'whistle-triple.mp3',
  'coin-toss': 'coin-toss.mp3',
  'pa-chime': 'pa-chime.mp3',
  'tunnel-steps': 'tunnel-steps.mp3',
  drumroll: 'drumroll.mp3',
  'cymbal-crash': 'cymbal-crash.mp3',
  'fireworks-launch': 'fireworks-launch.mp3',
  'fireworks-burst': 'fireworks-burst.mp3',
  'confetti-cannon': 'confetti-cannon.mp3',
  'pyro-flame': 'pyro-flame.mp3',
  'trophy-lift': 'trophy-lift.mp3',
  'trophy-reveal': 'trophy-reveal.mp3',
  'stadium-horn': 'stadium-horn.mp3',
  'crowd-roar-big': 'crowd-roar-big.mp3',
  'crowd-gasp': 'crowd-gasp.mp3',
  'crowd-boo': 'crowd-boo.mp3',
  'crowd-applause': 'crowd-applause.mp3',
  'crowd-chant': 'crowd-chant.mp3',
};

const ALL_SFX_FILES: Record<string, string> = { ...CORE_SFX_FILES, ...EXTRA_SFX_FILES };

// Static MP3 bundles are optional; only fetch files explicitly registered as present in public/assets/audio/.
const AVAILABLE_AUDIO_FILES = new Set<string>();

export function registerAvailableAudioFiles(files: Iterable<string>): void {
  for (const f of files) {
    if (f) AVAILABLE_AUDIO_FILES.add(String(f));
  }
}

export function createCowballAssetAudio(getSettings: () => Record<string, unknown>): CowballAssetAudioApi {
  const audioBase = 'assets/audio/';
  let currentMusic: TrackAudio | null = null;
  let currentMusicPath = '';
  let currentMusicId = '';
  let crowdLoop: HTMLAudioElement | null = null;
  const clipPools: Record<string, HTMLAudioElement[]> = Object.create(null);
  const clipIndex: Record<string, number> = Object.create(null);
  let retiringMusic: TrackAudio | null = null;
  let preloaded = false;

  const url = (name: string): string => new URL(audioBase + name, document.baseURI).href;

  const nvol = (key: string, fallback = 70): number => {
    const s = getSettings();
    const v = Number(s[key]);
    return clamp((Number.isFinite(v) ? v : fallback) / 100, 0, 1);
  };

  const master = (): number => nvol('vMaster', 80);

  function musicVolume(_trackId: string): number {
    return clamp(master() * nvol('vMusic', 55) * 0.92, 0, 1);
  }

  function applyTrackVolume(a: TrackAudio | null): void {
    if (!a) return;
    const trackId = a._cowballTrackId || currentMusicId;
    const fade = typeof a._cowballFadeLevel === 'number' && Number.isFinite(a._cowballFadeLevel) ? a._cowballFadeLevel : 1;
    try {
      a.volume = clamp(musicVolume(trackId) * fade, 0, 1);
    } catch {
      /* ignore audio volume lock */
    }
  }

  function updateVolumes(): void {
    if (currentMusic) applyTrackVolume(currentMusic);
    if (retiringMusic) applyTrackVolume(retiringMusic);
    if (crowdLoop) {
      const s = getSettings();
      const lvl = Number(crowdLoop.dataset.level || 0);
      crowdLoop.volume = s.stadiumSound ? clamp(master() * nvol('vCrowd', 60) * lvl * 0.78, 0, 1) : 0;
    }
  }

  function disposeTrack(a: TrackAudio | null): void {
    if (!a) return;
    if (a._cowballFadeTimer) {
      clearInterval(a._cowballFadeTimer);
      a._cowballFadeTimer = 0;
    }
    try {
      a.pause();
      a.currentTime = 0;
    } catch {
      /* ignore */
    }
  }

  function fadeTrack(a: TrackAudio | null, target: number, duration: number, done?: () => void): void {
    if (!a) {
      if (done) done();
      return;
    }
    if (a._cowballFadeTimer) {
      clearInterval(a._cowballFadeTimer);
      a._cowballFadeTimer = 0;
    }
    const startLevel = typeof a._cowballFadeLevel === 'number' && Number.isFinite(a._cowballFadeLevel) ? a._cowballFadeLevel : 1;
    const startTime = performance.now();
    const span = Math.max(0, Number(duration) || 0);
    if (span <= 0) {
      a._cowballFadeLevel = target;
      applyTrackVolume(a);
      if (done) done();
      return;
    }
    a._cowballFadeTimer = window.setInterval(() => {
      const progress = clamp((performance.now() - startTime) / span, 0, 1);
      const eased = progress * progress * (3 - 2 * progress);
      a._cowballFadeLevel = startLevel + (target - startLevel) * eased;
      applyTrackVolume(a);
      if (progress >= 1) {
        clearInterval(a._cowballFadeTimer);
        a._cowballFadeTimer = 0;
        a._cowballFadeLevel = target;
        applyTrackVolume(a);
        if (done) done();
      }
    }, 20);
  }

  function stopTrack(fadeMs = 0): void {
    if (retiringMusic) {
      disposeTrack(retiringMusic);
      retiringMusic = null;
    }
    const previous = currentMusic;
    currentMusic = null;
    currentMusicPath = '';
    currentMusicId = '';
    if (!previous) return;
    if (fadeMs > 0) {
      retiringMusic = previous;
      fadeTrack(previous, 0, fadeMs, () => {
        disposeTrack(previous);
        if (retiringMusic === previous) retiringMusic = null;
      });
    } else {
      disposeTrack(previous);
    }
  }

  function playTrack(_mode: string, trackId: string, onFailure?: () => void): boolean {
    const file = MUSIC_FILES[trackId];
    if (!file || !AVAILABLE_AUDIO_FILES.has(file)) {
      if (onFailure) onFailure();
      return false;
    }
    const path = url(file);
    if (currentMusicPath === path && currentMusic) {
      updateVolumes();
      if (currentMusic.paused) {
        const a = currentMusic;
        a._cowballFadeLevel = 0;
        const p = a.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (currentMusic === a) fadeTrack(a, 1, 420);
          }).catch(() => {
            if (currentMusic !== a) return;
            stopTrack();
            if (onFailure) onFailure();
          });
        } else {
          fadeTrack(a, 1, 420);
        }
      }
      return true;
    }
    stopTrack(560);
    currentMusicId = trackId;
    currentMusicPath = path;
    try {
      const a = new Audio(path) as TrackAudio;
      a.preload = 'auto';
      a.loop = true;
      a.volume = 0;
      (a as unknown as { playsInline?: boolean }).playsInline = true;
      a._cowballTrackId = trackId;
      a._cowballFadeLevel = 0;
      currentMusic = a;
      const fail = () => {
        if (currentMusic !== a) return;
        stopTrack();
        if (onFailure) onFailure();
      };
      a.addEventListener('error', fail, { once: true });
      const p = a.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (currentMusic === a) fadeTrack(a, 1, 720);
        }).catch(fail);
      } else {
        fadeTrack(a, 1, 720);
      }
      return true;
    } catch {
      stopTrack();
      if (onFailure) onFailure();
      return false;
    }
  }

  function playSfx(name: string, strength = 1, setting = 'vSfx', fallback: (() => void) | null = null): boolean {
    const file = ALL_SFX_FILES[name];
    if (!file || !AVAILABLE_AUDIO_FILES.has(file)) {
      if (fallback) fallback();
      return false;
    }
    const volume = clamp(master() * nvol(setting, setting === 'vBall' ? 80 : 85) * Number(strength || 0), 0, 1);
    if (volume <= 0.002) return true;
    try {
      let pool = clipPools[name];
      if (!pool) {
        pool = clipPools[name] = Array.from({ length: 3 }, () => {
          const a = new Audio(url(file));
          a.preload = 'auto';
          return a;
        });
        clipIndex[name] = 0;
      }
      const i = clipIndex[name]++ % pool.length;
      const a = pool[i];
      a.volume = volume;
      try {
        a.currentTime = 0;
      } catch {
        /* ignore */
      }
      let failed = false;
      const fail = () => {
        if (failed) return;
        failed = true;
        if (fallback) fallback();
      };
      a.addEventListener('error', fail, { once: true });
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(fail);
      return true;
    } catch {
      if (fallback) fallback();
      return false;
    }
  }

  function stopSfx(name: string): void {
    const pool = clipPools[name];
    if (!pool) return;
    pool.forEach((a) => {
      try {
        a.pause();
        a.currentTime = 0;
      } catch {
        /* ignore */
      }
    });
  }

  function crowd(level = 0): void {
    if (!AVAILABLE_AUDIO_FILES.has('stadium-ambience.mp3')) return;
    const s = getSettings();
    const lvl = s.stadiumSound ? clamp(Number(level) || 0, 0, 1) : 0;
    if (!crowdLoop) {
      try {
        crowdLoop = new Audio(url('stadium-ambience.mp3'));
        crowdLoop.loop = true;
        crowdLoop.preload = 'auto';
        crowdLoop.volume = 0;
        crowdLoop.dataset.level = '0';
      } catch {
        return;
      }
    }
    crowdLoop.dataset.level = String(lvl);
    updateVolumes();
    if (lvl < 0.015) {
      try {
        crowdLoop.pause();
      } catch {
        /* ignore */
      }
      return;
    }
    if (crowdLoop.paused) {
      const p = crowdLoop.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  }

  function cheer(level = 0.5): void {
    if (!getSettings().stadiumSound) return;
    const l = clamp(Number(level) || 0.5, 0.2, 1);
    playSfx(l >= 0.85 ? 'crowd-roar-big' : 'crowd-cheer', l >= 0.85 ? l * 0.9 : l, 'vCrowd');
  }

  function preloadCoreSfx(): void {
    if (preloaded || AVAILABLE_AUDIO_FILES.size === 0) return;
    preloaded = true;
    try {
      Object.entries(CORE_SFX_FILES).forEach(([name, file]) => {
        if (clipPools[name] || !AVAILABLE_AUDIO_FILES.has(file)) return;
        clipPools[name] = Array.from({ length: 3 }, () => {
          const a = new Audio(url(file));
          a.preload = 'auto';
          return a;
        });
        clipIndex[name] = 0;
      });
    } catch {
      /* ignore audio constructor failures */
    }
  }

  return {
    playTrack,
    stopTrack,
    playSfx,
    stopSfx,
    crowd,
    cheer,
    updateVolumes,
    active: () => !!currentMusic && !currentMusic.paused,
    isTrack: (id: string) => !!currentMusic && !currentMusic.paused && currentMusicId === id,
    preloadCoreSfx,
  };
}
