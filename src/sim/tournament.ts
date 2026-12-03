import { Rng } from '../core/rng';

export interface SimMatchSpec {
  seed?: number;
  homeStrength?: number;
  awayStrength?: number;
}

export interface SimMatchOutcome {
  homeGoals: number;
  awayGoals: number;
  xgHome: number;
  xgAway: number;
}

export function runJob(spec: SimMatchSpec = {}): SimMatchOutcome {
  const rng = new Rng(spec.seed ?? 1337);
  const homeAtk = Math.max(0.4, spec.homeStrength ?? 1.0);
  const awayAtk = Math.max(0.4, spec.awayStrength ?? 1.0);
  const xgHome = +(0.6 + rng.next() * 2.1 * homeAtk).toFixed(2);
  const xgAway = +(0.6 + rng.next() * 2.1 * awayAtk).toFixed(2);
  const homeGoals = Math.max(0, Math.round(xgHome + (rng.next() - 0.5) * 1.4));
  const awayGoals = Math.max(0, Math.round(xgAway + (rng.next() - 0.5) * 1.4));
  return { homeGoals, awayGoals, xgHome, xgAway };
}
