/**
 * Analytical ballistic trajectory predictor and 12x8 tactical pitch influence grid.
 * Predicts ball landing/intercept points including spin curve, wind, bounce, and ground drag.
 */
export interface BallStateInput {
  x: number;
  y: number;
  h: number;
  vx: number;
  vy: number;
  vh: number;
  curve?: number;
  spin?: number;
  windX?: number;
  windY?: number;
  weather?: string;
  bounds?: { left: number; right: number; top: number; bottom: number };
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  goalHalfH?: number;
  bounceRestitution?: number;
  lowGrav?: boolean;
}

export interface BallTrajectoryPoint {
  t: number;
  x: number;
  y: number;
  h: number;
  vx: number;
  vy: number;
}

export interface BallPredictionResult {
  landingX: number;
  landingY: number;
  landingT: number;
  interceptX: number;
  interceptY: number;
  interceptT: number;
  goalArrivalSide: 0 | 1 | -1;
  goalArrivalY: number | null;
  samples: BallTrajectoryPoint[];
  waypoints?: BallTrajectoryPoint[];
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

export function predictBallTrajectory(
  input: BallStateInput,
  horizonTicks = 36,
  stepTicks = 2,
  out?: BallPredictionResult,
): BallPredictionResult {
  let x = Number(input.x) || 0;
  let y = Number(input.y) || 0;
  let h = Math.max(0, Number(input.h) || 0);
  let vx = Number(input.vx) || 0;
  let vy = Number(input.vy) || 0;
  let vh = Number(input.vh) || 0;
  const rawSpin = input.spin !== undefined ? input.spin : input.curve;
  let spin = clamp(Number(rawSpin) || 0, -0.095, 0.095);
  const wx = Number(input.windX) || 0;
  const wy = Number(input.windY) || 0;
  const weather = input.weather || 'clear';

  const b = input.bounds;
  const hasBounds = !!(
    b ||
    (input.left !== undefined && input.right !== undefined && input.top !== undefined && input.bottom !== undefined)
  );
  const bLeft = b ? b.left : (Number(input.left) || 0);
  const bRight = b ? b.right : (Number(input.right) || 0);
  const bTop = b ? b.top : (Number(input.top) || 0);
  const bBottom = b ? b.bottom : (Number(input.bottom) || 0);
  const goalHalfH = Number(input.goalHalfH) > 0 ? Number(input.goalHalfH) : 75;
  const centerY = (bTop + bBottom) * 0.5;
  const grav = input.lowGrav ? 0.0052 : 0.011;
  const bounceRest = Number.isFinite(input.bounceRestitution) ? Number(input.bounceRestitution) : 0.6;

  const dt = Math.max(0.5, stepTicks);
  const steps = Math.max(1, Math.min(48, Math.ceil(horizonTicks / dt)));
  const samples: BallTrajectoryPoint[] = out && Array.isArray(out.samples) ? out.samples : [];

  const spinDecay = Math.pow(0.986, dt);
  const snowDamp = Math.pow(0.986, dt);
  const rainSlide = Math.pow(1.0035, dt);
  const airDamp = Math.pow(0.992, dt);
  const groundDamp = Math.pow(0.972, dt);

  let landingX = x;
  let landingY = y;
  let landingT = 0;
  let landed = h <= 0.15;
  let interceptX = x;
  let interceptY = y;
  let interceptT = 0;
  let goalArrivalSide: 0 | 1 | -1 = -1;
  let goalArrivalY: number | null = null;
  let written = 0;

  for (let i = 1; i <= steps; i++) {
    const t = i * dt;
    const prevX = x;
    const prevY = y;

    // Spin curve
    const speedSq = vx * vx + vy * vy;
    if ((spin > 0.0001 || spin < -0.0001) && speedSq > 0.0484) {
      const speed = Math.sqrt(speedSq);
      const mag = spin * clamp(speed / 8.5, 0.2, 1.45) * dt;
      vx += (-vy / speed) * mag;
      vy += (vx / speed) * mag;
      spin *= spinDecay;
    }

    // Wind / weather drag
    if (h > 0.08) {
      const airFactor = clamp(0.0022 * Math.min(2.2, h), 0, 0.006);
      vx += wx * airFactor * dt;
      vy += wy * airFactor * dt;
    } else if (weather === 'snow') {
      vx *= snowDamp;
      vy *= snowDamp;
    } else if (weather === 'rain') {
      vx *= rainSlide;
      vy *= rainSlide;
    }

    // Standard air & grass damping
    const damp = h > 0.08 ? airDamp : groundDamp;
    vx *= damp;
    vy *= damp;
    x += vx * dt;
    y += vy * dt;

    // Vertical arc
    if (h > 0 || vh !== 0) {
      vh -= grav * dt;
      h += vh * dt;
      if (h <= 0) {
        h = 0;
        if (!landed) {
          landed = true;
          landingX = x;
          landingY = y;
          landingT = t;
        }
        vh = Math.abs(vh) > 0.04 ? Math.abs(vh) * bounceRest : 0;
      }
    }

    if (hasBounds) {
      if (x < bLeft) {
        if (goalArrivalSide === -1 && prevX >= bLeft) {
          const frac = clamp((bLeft - prevX) / Math.min(-1e-6, x - prevX), 0, 1);
          const cy = prevY + (y - prevY) * frac;
          if (Math.abs(cy - centerY) <= goalHalfH * 1.45) {
            goalArrivalSide = 0;
            goalArrivalY = cy;
          }
        }
        x = bLeft + (bLeft - x) * 0.6;
        vx = Math.abs(vx) * 0.72;
      } else if (x > bRight) {
        if (goalArrivalSide === -1 && prevX <= bRight) {
          const frac = clamp((bRight - prevX) / Math.max(1e-6, x - prevX), 0, 1);
          const cy = prevY + (y - prevY) * frac;
          if (Math.abs(cy - centerY) <= goalHalfH * 1.45) {
            goalArrivalSide = 1;
            goalArrivalY = cy;
          }
        }
        x = bRight - (x - bRight) * 0.6;
        vx = -Math.abs(vx) * 0.72;
      }
      if (y < bTop) {
        y = bTop + (bTop - y) * 0.6;
        vy = Math.abs(vy) * 0.72;
      } else if (y > bBottom) {
        y = bBottom - (y - bBottom) * 0.6;
        vy = -Math.abs(vy) * 0.72;
      }
    }

    let pt = samples[written];
    if (pt) {
      pt.t = t;
      pt.x = x;
      pt.y = y;
      pt.h = h;
      pt.vx = vx;
      pt.vy = vy;
    } else {
      pt = { t, x, y, h, vx, vy };
      samples.push(pt);
    }
    written++;

    if (h <= 1.05 && t >= 6 && t <= 16 && interceptT === 0) {
      interceptX = x;
      interceptY = y;
      interceptT = t;
    }
  }

  samples.length = written;

  if (!landed && written > 0) {
    const last = samples[written - 1];
    if (last) {
      landingX = last.x;
      landingY = last.y;
      landingT = last.t;
    }
  }
  if (interceptT === 0) {
    const idx = Math.min(written - 1, 4);
    const sample = samples[idx];
    if (sample) {
      interceptX = sample.x;
      interceptY = sample.y;
      interceptT = sample.t;
    }
  }

  if (out) {
    out.landingX = landingX;
    out.landingY = landingY;
    out.landingT = landingT;
    out.interceptX = interceptX;
    out.interceptY = interceptY;
    out.interceptT = interceptT;
    out.goalArrivalSide = goalArrivalSide;
    out.goalArrivalY = goalArrivalY;
    out.samples = samples;
    out.waypoints = samples;
    return out;
  }

  return {
    landingX,
    landingY,
    landingT,
    interceptX,
    interceptY,
    interceptT,
    goalArrivalSide,
    goalArrivalY,
    samples,
    waypoints: samples,
  };
}

export interface GridEntity {
  x: number;
  y: number;
  team: number;
  role?: string;
  dismissed?: boolean;
}

export interface InfluenceGridResult {
  cols: number;
  rows: number;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Positive = team 0 control, negative = team 1 control. */
  cells: Float32Array;
}

/**
 * 12x8 spatial influence map across the pitch for rapid off-ball positioning
 * and open pass-lane scoring.
 */
export function computeInfluenceGrid(
  entities: readonly GridEntity[],
  left: number,
  top: number,
  width: number,
  height: number,
  cols = 12,
  rows = 8,
  outCells?: Float32Array,
): InfluenceGridResult {
  const total = cols * rows;
  const cells = outCells && outCells.length === total ? outCells : new Float32Array(total);
  cells.fill(0);

  const cw = width / cols;
  const ch = height / rows;
  const invCw = 1 / cw;
  const invCh = 1 / ch;
  const sigmaSq = Math.max(100, cw * cw + ch * ch) * 1.65;
  const invSigmaSq = 1 / sigmaSq;
  const cutoff = sigmaSq * 4.5;
  const maxR = Math.sqrt(cutoff);

  for (let i = 0; i < entities.length; i++) {
    const e = entities[i];
    if (!e || e.dismissed || e.role === 'gk') continue;
    const sign = e.team === 0 ? 1 : -1;
    const rMin = clamp(Math.floor((e.y - maxR - top) * invCh - 0.5), 0, rows - 1);
    const rMax = clamp(Math.ceil((e.y + maxR - top) * invCh - 0.5), 0, rows - 1);
    const cMin = clamp(Math.floor((e.x - maxR - left) * invCw - 0.5), 0, cols - 1);
    const cMax = clamp(Math.ceil((e.x + maxR - left) * invCw - 0.5), 0, cols - 1);
    for (let ry = rMin; ry <= rMax; ry++) {
      const cy = top + (ry + 0.5) * ch;
      const dy = e.y - cy;
      const dy2 = dy * dy;
      const rowOff = ry * cols;
      for (let cx = cMin; cx <= cMax; cx++) {
        const px = left + (cx + 0.5) * cw;
        const dx = e.x - px;
        const d2 = dx * dx + dy2;
        if (d2 > cutoff) continue;
        cells[rowOff + cx] += sign * Math.exp(-d2 * invSigmaSq);
      }
    }
  }

  return { cols, rows, left, top, width, height, cells };
}

export function sampleInfluenceGrid(grid: InfluenceGridResult, x: number, y: number): number {
  const cx = clamp(Math.floor(((x - grid.left) / Math.max(1, grid.width)) * grid.cols), 0, grid.cols - 1);
  const cy = clamp(Math.floor(((y - grid.top) / Math.max(1, grid.height)) * grid.rows), 0, grid.rows - 1);
  return grid.cells[cy * grid.cols + cx] || 0;
}
