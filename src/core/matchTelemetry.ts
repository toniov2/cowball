export type StaminaTier = 'high' | 'mid' | 'low';

export interface ShotTelemetryInput {
  speedSim: number;
  distUnits: number;
  chip?: boolean;
  finesse?: boolean;
  lowDriven?: boolean;
  knuckle?: boolean;
  volley?: boolean;
  perfect?: boolean;
  fire?: boolean;
}

export interface ShotTelemetry {
  kmh: number;
  meters: number;
  tag: string;
  notable: boolean;
}

export function computeStaminaPct(stamina01: number): number {
  if (!Number.isFinite(stamina01)) return 100;
  return Math.max(0, Math.min(100, Math.round(stamina01 * 100)));
}

export function staminaTier(pct: number): StaminaTier {
  if (pct >= 50) return 'high';
  if (pct >= 22) return 'mid';
  return 'low';
}

export function computeShotTelemetry(input: ShotTelemetryInput): ShotTelemetry {
  const sp = Number.isFinite(input.speedSim) ? Math.max(0, input.speedSim) : 0;
  const dist = Number.isFinite(input.distUnits) ? Math.max(0, input.distUnits) : 0;
  // Simulation field spans 760 units (~105m standard pitch). Peak normal shot ~21..26 -> ~116..138 km/h.
  const kmh = Math.max(32, Math.min(148, Math.round(sp * 5.2 + 8)));
  const meters = Math.max(2, Math.min(60, Math.round(dist * (105 / 760))));

  let tag = 'Удар';
  if (input.fire) tag = 'Сверхудар';
  else if (input.perfect) tag = 'Идеальный тайминг';
  else if (input.chip) tag = 'Переброс';
  else if (input.volley) tag = 'Слёта';
  else if (input.knuckle) tag = 'Мощный выстрел';
  else if (input.finesse) tag = 'Закрученный';
  else if (input.lowDriven) tag = 'Низом';
  else if (kmh >= 104) tag = 'Пушечный удар';

  const notable = !!(input.fire || input.perfect || kmh >= 98 || meters >= 22);
  return { kmh, meters, tag, notable };
}

export function formatGoalBroadcastMeta(params: {
  scorerName: string;
  teamName: string;
  scoreA: number;
  scoreB: number;
  matchMin: number;
  ownGoal?: boolean;
  shotMeta?: ShotTelemetry | null;
}): { headlineLine: string; detailLine: string } {
  const minClamped = Math.max(1, Math.min(90, Math.round(params.matchMin || 1)));
  const headlineLine = `${params.scorerName} · ${params.teamName} · ${params.scoreA} : ${params.scoreB}`;
  if (params.ownGoal || !params.shotMeta) {
    return {
      headlineLine,
      detailLine: `${minClamped}'${params.ownGoal ? ' · Автогол' : ''}`,
    };
  }
  return {
    headlineLine,
    detailLine: `${minClamped}' · ${params.shotMeta.tag} · ${params.shotMeta.kmh} км/ч · ${params.shotMeta.meters} м`,
  };
}
