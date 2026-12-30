import { writeSnapshot } from '../save/storage';
import { migrate } from '../save/migrations';
import { clampInt } from './shared';

const BACKUP_KEY = 'cowball_backup_v31';
const PREIMPORT_KEY = 'cowball_preimport_v31';
const RANGES: Record<string, [number, number]> = {
  btn: [65, 145], opac: [30, 100], vMaster: [0, 100], vMusic: [0, 100], vSfx: [0, 100], vCrowd: [0, 100],
  cameraFov: [40, 75], cameraHeight: [70, 150], cameraDistance: [70, 150], cameraSmooth: [50, 150],
  sensitivity: [50, 150], deadZone: [0, 40],
};
const BOOL_KEYS = ['rulesEnabled', 'minimapV21', 'oneButtonV21', 'localTouchV21', 'commentaryVoiceV21', 'mutNoOut', 'mutGoldenGoal', 'mutLowGrav', 'mutBigBall', 'mutTurbo', 'mutSuperCurve', 'mutMagnet', 'coatVariety', 'useCustomForm'];
const ENUMS: Array<[string, string[]]> = [
  ['lang', ['ru', 'en', 'fr', 'es', 'tr', 'az']], ['joyMode', ['float', 'fixed']],
  ['stadiumSeatPal', ['classic', 'blue', 'gold', 'crimson', 'emerald', 'neon']], ['stadiumNetColor', ['white', 'gold', 'neon', 'cyan', 'red']],
  ['uiAnim', ['full', 'reduced', 'off']],
];

export function sanitizeSettings(settings: Record<string, unknown>, def: Record<string, unknown>): void {
  if (![3, 5, 11].includes(Number(settings.size))) settings.size = def.size;
  if (![30, 45, 60, 90, 120, 0].includes(Number(settings.fpsCap))) settings.fpsCap = def.fpsCap;
  if (![0, 1, 2].includes(Number(settings.diff))) settings.diff = def.diff;
  for (const [k, vals] of ENUMS) if (!vals.includes(String(settings[k] || ''))) settings[k] = k === 'lang' ? 'ru' : def[k];
  for (const [k, [lo, hi]] of Object.entries(RANGES)) settings[k] = clampInt(settings[k], lo, hi, Number(def[k] ?? lo));
  for (const k of BOOL_KEYS) if (typeof settings[k] !== 'boolean') settings[k] = Boolean(def[k]);
  if (!Array.isArray(settings.achievementsV21)) settings.achievementsV21 = [];
  if (!Array.isArray(settings.customClubs)) settings.customClubs = [];
  if (!settings.challengeStars || typeof settings.challengeStars !== 'object') settings.challengeStars = {};
  if (!Array.isArray(settings.savedReplays)) settings.savedReplays = [];
  if (!settings.dailyStats || typeof settings.dailyStats !== 'object') settings.dailyStats = { played: 0, bestPoints: 0, lastDate: '' };
  if (!settings.arcadeBest || typeof settings.arcadeBest !== 'object') settings.arcadeBest = { gkSurvival: 0, footTennisWins: 0 };
}

export function loadPersistedSettings(def: Record<string, unknown>): { settings: Record<string, unknown>; recovered: boolean } {
  const settings: Record<string, unknown> = { ...def };
  let recovered = false;
  const tryRead = (key: string): Record<string, unknown> | null => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const res = migrate(JSON.parse(raw));
      return res.ok ? res.save : null;
    } catch { return null; }
  };
  const main = tryRead('cowball');
  if (main) Object.assign(settings, main);
  else {
    const backup = tryRead(BACKUP_KEY) || tryRead(PREIMPORT_KEY);
    if (backup) {
      Object.assign(settings, backup);
      recovered = true;
      try { localStorage.setItem('cowball', JSON.stringify(backup)); } catch {}
    }
  }
  sanitizeSettings(settings, def);
  return { settings, recovered };
}

export function persistSettings(settings: Record<string, unknown>): boolean {
  try {
    const json = JSON.stringify(settings);
    localStorage.setItem('cowball', json);
    localStorage.setItem(BACKUP_KEY, json);
    void writeSnapshot(json).catch(() => {});
    return true;
  } catch { return false; }
}

export function exportSettingsJson(settings: Record<string, unknown>): string {
  return JSON.stringify({ app: 'Cowball', version: '1.9.3', exportedAt: new Date().toISOString(), settings }, null, 2);
}
