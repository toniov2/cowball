import { z } from 'zod';

const SaveBaseSchema = z
  .object({
    v: z.number().optional(),
    lang: z.string().optional(),
    gfx: z.string().optional(),
  })
  .passthrough();

export type SaveMigrationResult =
  | { ok: true; save: Record<string, unknown> }
  | { ok: false; error: string };

function asPlainObj(v: unknown): Record<string, unknown> | null {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
}

function clampFiniteInt(v: unknown, lo: number, hi: number, fb: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fb;
  return Math.max(lo, Math.min(hi, Math.round(n)));
}

export function migrate(raw: unknown): SaveMigrationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid save payload: expected object' };
  }
  const parsed = SaveBaseSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid save schema' };
  }

  const save: Record<string, unknown> = { ...parsed.data };
  const rawVer = typeof save.v === 'number' && Number.isFinite(save.v) ? save.v : 1;
  save.v = Math.max(2, Math.floor(rawVer));

  // Normalize array collections if present in corrupted shape
  for (const arrKey of ['achievementsV21', 'customClubs', 'savedReplays']) {
    if (arrKey in save && !Array.isArray(save[arrKey])) {
      save[arrKey] = [];
    }
  }

  // Sanitize Ultimate Team nested payload if present
  const ut = asPlainObj(save.ut);
  if (ut) {
    const cleanUt: Record<string, unknown> = { ...ut };
    cleanUt.coins = clampFiniteInt(ut.coins, 0, 999_999_999, 0);
    if (!Array.isArray(cleanUt.cards)) cleanUt.cards = [];
    if (!Array.isArray(cleanUt.squad)) cleanUt.squad = [];
    if ('chem' in cleanUt && !Number.isFinite(Number(cleanUt.chem))) cleanUt.chem = 0;
    save.ut = cleanUt;
  }

  // Sanitize Career nested payload if present
  const career = asPlainObj(save.career);
  if (career) {
    const cleanCareer: Record<string, unknown> = { ...career };
    if ('coins' in cleanCareer || 'budget' in cleanCareer) {
      if ('coins' in cleanCareer) cleanCareer.coins = clampFiniteInt(cleanCareer.coins, 0, 999_999_999, 0);
      if ('budget' in cleanCareer) cleanCareer.budget = clampFiniteInt(cleanCareer.budget, 0, 999_999_999, 0);
    }
    if ('season' in cleanCareer) cleanCareer.season = clampFiniteInt(cleanCareer.season, 1, 999, 1);
    if ('week' in cleanCareer) cleanCareer.week = clampFiniteInt(cleanCareer.week, 0, 200, 0);
    if ('points' in cleanCareer) cleanCareer.points = clampFiniteInt(cleanCareer.points, 0, 9999, 0);
    save.career = cleanCareer;
  }

  // Sanitize Avatar customization if present
  const av = asPlainObj(save.av);
  if (av) {
    const cleanAv: Record<string, unknown> = { ...av };
    if ('number' in cleanAv) cleanAv.number = clampFiniteInt(cleanAv.number, 1, 99, 10);
    if ('surname' in cleanAv) cleanAv.surname = String(cleanAv.surname || '').slice(0, 16);
    if ('coat' in cleanAv && typeof cleanAv.coat !== 'string') delete cleanAv.coat;
    save.av = cleanAv;
  }

  const daily = asPlainObj(save.dailyStats);
  if (daily) {
    save.dailyStats = {
      ...daily,
      played: clampFiniteInt(daily.played, 0, 100_000, 0),
      bestPoints: clampFiniteInt(daily.bestPoints, 0, 100_000, 0),
      lastDate: typeof daily.lastDate === 'string' ? daily.lastDate.slice(0, 24) : '',
    };
  }

  const arcade = asPlainObj(save.arcadeBest);
  if (arcade) {
    save.arcadeBest = {
      ...arcade,
      gkSurvival: clampFiniteInt(arcade.gkSurvival, 0, 100_000, 0),
      footTennisWins: clampFiniteInt(arcade.footTennisWins, 0, 100_000, 0),
    };
  }

  return { ok: true, save };
}
