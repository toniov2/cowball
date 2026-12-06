export type ControlButtonId =
  | 'bKick'
  | 'bPass'
  | 'bSprint'
  | 'bSwitch'
  | 'bCross'
  | 'bGkRush';

export interface ControlPoint {
  x: number;
  y: number;
}

export type ControlPositions = Record<ControlButtonId, ControlPoint>;
export type ControlSizes = Record<ControlButtonId, number>;

export const CONTROL_BUTTON_IDS: readonly ControlButtonId[] = [
  'bKick',
  'bPass',
  'bSprint',
  'bSwitch',
  'bCross',
  'bGkRush',
];

export const CONTROL_POS_BOUNDS = {
  minX: 6,
  maxX: 94,
  minY: 14,
  maxY: 90,
} as const;

export const CONTROL_SIZE_BOUNDS = {
  min: 65,
  max: 145,
  defaultVal: 100,
} as const;

export const DEFAULT_CONTROL_POSITIONS: ControlPositions = {
  bKick: { x: 89, y: 78 },
  bPass: { x: 74, y: 80 },
  bSprint: { x: 90, y: 54 },
  bSwitch: { x: 75, y: 57 },
  bCross: { x: 61, y: 71 },
  bGkRush: { x: 78, y: 39 },
};

export const DEFAULT_CONTROL_SIZES: ControlSizes = {
  bKick: 100,
  bPass: 100,
  bSprint: 100,
  bSwitch: 100,
  bCross: 100,
  bGkRush: 100,
};

export function clampControlCoord(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n * 10) / 10));
}

export function clampControlSize(value: unknown, fallback: number = CONTROL_SIZE_BOUNDS.defaultVal): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(CONTROL_SIZE_BOUNDS.min, Math.min(CONTROL_SIZE_BOUNDS.max, Math.round(n)));
}

export function sanitizeControlPositions(raw?: Partial<Record<string, Partial<ControlPoint>>> | null): ControlPositions {
  const out = {} as ControlPositions;
  for (const id of CONTROL_BUTTON_IDS) {
    const def = DEFAULT_CONTROL_POSITIONS[id];
    const src = raw && typeof raw === 'object' ? raw[id] : undefined;
    out[id] = {
      x: clampControlCoord(src?.x, CONTROL_POS_BOUNDS.minX, CONTROL_POS_BOUNDS.maxX, def.x),
      y: clampControlCoord(src?.y, CONTROL_POS_BOUNDS.minY, CONTROL_POS_BOUNDS.maxY, def.y),
    };
  }
  return out;
}

export function sanitizeControlSizes(raw?: Partial<Record<string, unknown>> | null): ControlSizes {
  const out = {} as ControlSizes;
  for (const id of CONTROL_BUTTON_IDS) {
    out[id] = clampControlSize(raw && typeof raw === 'object' ? raw[id] : undefined, DEFAULT_CONTROL_SIZES[id]);
  }
  return out;
}

export function swapControlPair(
  positions: ControlPositions,
  a: ControlButtonId,
  b: ControlButtonId
): ControlPositions {
  const clean = sanitizeControlPositions(positions);
  if (a === b) return clean;
  return {
    ...clean,
    [a]: { ...clean[b] },
    [b]: { ...clean[a] },
  };
}

export function mirrorControlPositions(positions: ControlPositions): ControlPositions {
  const clean = sanitizeControlPositions(positions);
  const out = {} as ControlPositions;
  for (const id of CONTROL_BUTTON_IDS) {
    out[id] = {
      x: clampControlCoord(100 - clean[id].x, CONTROL_POS_BOUNDS.minX, CONTROL_POS_BOUNDS.maxX, clean[id].x),
      y: clean[id].y,
    };
  }
  return out;
}

export function computeButtonScaleFactor(globalSizePct: unknown, buttonSizePct: unknown): number {
  const g = clampControlSize(globalSizePct, 100);
  const b = clampControlSize(buttonSizePct, 100);
  return Math.round(((g / 100) * (b / 100)) * 1000) / 1000;
}
