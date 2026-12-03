import type { PerfReport } from './profiler';

export type Tier = 'min' | 'low' | 'med' | 'high' | 'ultra';

const TIERS: readonly Tier[] = ['min', 'low', 'med', 'high', 'ultra'];

/**
 * Recommends a graphics tier from recent frame timings with hysteresis to avoid rapid toggling.
 */
export function recommendTier(current: Tier, report: PerfReport): Tier {
  const idx = TIERS.indexOf(current);
  const curIdx = idx === -1 ? 4 : idx;
  if (!report || report.frames < 30) {
    return TIERS[curIdx]!;
  }
  if (report.p95Ms > 28 || report.avgMs > 22) {
    return TIERS[Math.max(0, curIdx - 1)]!;
  }
  if (report.p95Ms < 11.5 && report.avgMs < 10.5) {
    return TIERS[Math.min(TIERS.length - 1, curIdx + 1)]!;
  }
  return TIERS[curIdx]!;
}
