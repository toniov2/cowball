/** Analytical ballistic trajectory predictor and 12x8 tactical pitch influence grid. */
export interface BallStateInput {
  x: number; y: number; h: number; vx: number; vy: number; vh: number;
  curve?: number; spin?: number; topspin?: number; windX?: number; windY?: number; weather?: string;
  bounds?: { left: number; right: number; top: number; bottom: number };
  left?: number; right?: number; top?: number; bottom?: number;
  goalHalfH?: number; bounceRestitution?: number; lowGrav?: boolean;
}

export interface BallTrajectoryPoint { t: number; x: number; y: number; h: number; vx: number; vy: number; }

export interface BallPredictionResult {
  landingX: number; landingY: number; landingT: number;
  interceptX: number; interceptY: number; interceptT: number;
  goalArrivalSide: 0 | 1 | -1; goalArrivalY: number | null;
  samples: BallTrajectoryPoint[]; waypoints?: BallTrajectoryPoint[];
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

export function predictBallTrajectory(
  input: BallStateInput, horizonTicks = 36, stepTicks = 2, out?: BallPredictionResult,
): BallPredictionResult {
  let x = Number(input.x) || 0, y = Number(input.y) || 0, h = Math.max(0, Number(input.h) || 0);
  let vx = Number(input.vx) || 0, vy = Number(input.vy) || 0, vh = Number(input.vh) || 0;
  let spin = clamp(Number(input.spin !== undefined ? input.spin : input.curve) || 0, -0.095, 0.095);
  let topspin = clamp(Number(input.topspin) || 0, -0.055, 0.055);
  const wx = Number(input.windX) || 0, wy = Number(input.windY) || 0, weather = input.weather || 'clear';
  const isSnow = weather === 'snow', wet = weather === 'rain' ? 0.9 : 0;
  const b = input.bounds;
  const hasBounds = !!(b || (input.left !== undefined && input.right !== undefined && input.top !== undefined && input.bottom !== undefined));
  const bLeft = b ? b.left : (Number(input.left) || 0), bRight = b ? b.right : (Number(input.right) || 0);
  const bTop = b ? b.top : (Number(input.top) || 0), bBottom = b ? b.bottom : (Number(input.bottom) || 0);
  const goalHalfH = Number(input.goalHalfH) > 0 ? Number(input.goalHalfH) : 75, centerY = (bTop + bBottom) * 0.5;
  const grav = input.lowGrav ? 0.0052 : 0.0108;
  const hasCustomRest = Number.isFinite(input.bounceRestitution);
  const customRest = hasCustomRest ? Number(input.bounceRestitution) : 0.6;
  const dt = Math.max(0.5, stepTicks), steps = clamp(Math.ceil(horizonTicks / dt), 1, 48);
  const samples: BallTrajectoryPoint[] = out && Array.isArray(out.samples) ? out.samples : [];
  const topDecay = Math.pow(0.986, dt);

  let landingX = x, landingY = y, landingT = 0, landed = h <= 0.15;
  let interceptX = x, interceptY = y, interceptT = 0;
  let goalArrivalSide: 0 | 1 | -1 = -1, goalArrivalY: number | null = null, written = 0;

  for (let i = 1; i <= steps; i++) {
    const t = i * dt, prevX = x, prevY = y, air = h > 0.025;
    const sp0 = Math.sqrt(vx * vx + vy * vy);
    if (sp0 > 0.0001) {
      if (air) {
        const drag = 0.0020 + clamp(sp0 * 0.00046 + sp0 * sp0 * 0.000012, 0, 0.0115);
        const k = Math.pow(1 - drag, dt);
        vx *= k; vy *= k;
      } else {
        const baseDrag = isSnow ? 0.0142 : 0.0074 * (1 - wet * 0.40);
        const quadDrag = isSnow ? 0.00058 : clamp(sp0 * 0.00038, 0, 0.0052);
        const rollDecel = isSnow ? 0.0125 : 0.0080 * (1 - wet * 0.46);
        const ns = Math.max(0, sp0 * Math.pow(1 - (baseDrag + quadDrag), dt) - rollDecel * dt);
        const k = ns / sp0; vx *= k; vy *= k;
      }
    }
    const speedSq = vx * vx + vy * vy;
    if ((spin > 0.0001 || spin < -0.0001) && speedSq > 0.09) {
      const speed = Math.sqrt(speedSq), invSpeed = 1 / speed;
      const airGain = air ? (0.92 + clamp(1 - speed / 24, 0, 0.34)) : 0.58;
      const mag = spin * clamp(speed / 8.5, 0.22, 1.48) * airGain * dt;
      const ovx = vx, ovy = vy;
      vx += -ovy * invSpeed * mag;
      vy += ovx * invSpeed * mag;
      spin *= Math.pow(air ? 0.992 : 0.976, dt);
    }
    if (h > 0.08) {
      const af = clamp(0.0022 * Math.min(2.2, h), 0, 0.006);
      vx += wx * af * dt; vy += wy * af * dt;
    }
    x += vx * dt; y += vy * dt;

    if (h > 0 || vh !== 0) {
      const sp1 = Math.sqrt(vx * vx + vy * vy);
      const topLift = air ? topspin * clamp(sp1 / 13.5, 0, 1.28) * 0.048 : 0;
      vh -= (grav + topLift) * dt; h += vh * dt; topspin *= topDecay;
      if (h <= 0) {
        h = 0;
        if (!landed) { landed = true; landingX = x; landingY = y; landingT = t; }
        if (vh < -0.052) {
          const rest = hasCustomRest ? customRest : (isSnow ? 0.46 : clamp(0.60 + wet * 0.06 - topspin * 1.35, 0.44, 0.74));
          vh = Math.abs(vh) * rest;
          const slideK = isSnow ? 0.88 : clamp(0.942 + wet * 0.038 + topspin * 1.15, 0.82, 1.02) * (wet > 0.25 && sp1 > 4.2 ? 1 + wet * 0.022 : 1);
          vx *= slideK; vy *= slideK;
          if (Math.abs(spin) > 0.001) {
            const bsp = Math.sqrt(vx * vx + vy * vy);
            if (bsp > 0.15) {
              const ovx = vx, ovy = vy, invBsp = 1 / bsp, kick = spin * (isSnow ? 3.2 : 5.4);
              vx += -ovy * invBsp * kick; vy += ovx * invBsp * kick;
            }
            spin *= 0.78;
          }
          topspin *= 0.42;
        } else { vh = 0; topspin = 0; }
      }
    }
    if (hasBounds) {
      if (x < bLeft) {
        if (goalArrivalSide === -1 && prevX >= bLeft) {
          const cy = prevY + (y - prevY) * clamp((bLeft - prevX) / Math.min(-1e-6, x - prevX), 0, 1);
          if (Math.abs(cy - centerY) <= goalHalfH * 1.45) { goalArrivalSide = 0; goalArrivalY = cy; }
        }
        x = bLeft + (bLeft - x) * 0.6; vx = Math.abs(vx) * 0.72;
      } else if (x > bRight) {
        if (goalArrivalSide === -1 && prevX <= bRight) {
          const cy = prevY + (y - prevY) * clamp((bRight - prevX) / Math.max(1e-6, x - prevX), 0, 1);
          if (Math.abs(cy - centerY) <= goalHalfH * 1.45) { goalArrivalSide = 1; goalArrivalY = cy; }
        }
        x = bRight - (x - bRight) * 0.6; vx = -Math.abs(vx) * 0.72;
      }
      if (y < bTop) { y = bTop + (bTop - y) * 0.6; vy = Math.abs(vy) * 0.72; }
      else if (y > bBottom) { y = bBottom - (y - bBottom) * 0.6; vy = -Math.abs(vy) * 0.72; }
    }
    const pt = samples[written];
    if (pt) { pt.t = t; pt.x = x; pt.y = y; pt.h = h; pt.vx = vx; pt.vy = vy; }
    else samples.push({ t, x, y, h, vx, vy });
    written++;
    if (h <= 1.05 && t >= 6 && t <= 16 && interceptT === 0) { interceptX = x; interceptY = y; interceptT = t; }
  }
  samples.length = written;
  if (!landed && written > 0) { const last = samples[written - 1]!; landingX = last.x; landingY = last.y; landingT = last.t; }
  if (interceptT === 0 && written > 0) { const s = samples[Math.min(written - 1, 4)]!; interceptX = s.x; interceptY = s.y; interceptT = s.t; }
  const res = out || ({} as BallPredictionResult);
  res.landingX = landingX; res.landingY = landingY; res.landingT = landingT;
  res.interceptX = interceptX; res.interceptY = interceptY; res.interceptT = interceptT;
  res.goalArrivalSide = goalArrivalSide; res.goalArrivalY = goalArrivalY;
  res.samples = samples; res.waypoints = samples;
  return res;
}

export interface GridEntity { x: number; y: number; team: number; role?: string; dismissed?: boolean; }
export interface InfluenceGridResult {
  cols: number; rows: number; left: number; top: number; width: number; height: number; cells: Float32Array;
}

export function computeInfluenceGrid(
  entities: readonly GridEntity[], left: number, top: number, width: number, height: number,
  cols = 12, rows = 8, outCells?: Float32Array,
): InfluenceGridResult {
  const total = cols * rows;
  const cells = outCells && outCells.length === total ? outCells : new Float32Array(total);
  cells.fill(0);
  const cw = width / cols, ch = height / rows, invCw = 1 / cw, invCh = 1 / ch;
  const sigmaSq = Math.max(100, cw * cw + ch * ch) * 1.65, invSigmaSq = 1 / sigmaSq, cutoff = sigmaSq * 4.5, maxR = Math.sqrt(cutoff);
  for (let i = 0; i < entities.length; i++) {
    const e = entities[i];
    if (!e || e.dismissed || e.role === 'gk') continue;
    const sign = e.team === 0 ? 1 : -1;
    const rMin = clamp(Math.floor((e.y - maxR - top) * invCh - 0.5), 0, rows - 1);
    const rMax = clamp(Math.ceil((e.y + maxR - top) * invCh - 0.5), 0, rows - 1);
    const cMin = clamp(Math.floor((e.x - maxR - left) * invCw - 0.5), 0, cols - 1);
    const cMax = clamp(Math.ceil((e.x + maxR - left) * invCw - 0.5), 0, cols - 1);
    for (let ry = rMin; ry <= rMax; ry++) {
      const dy = e.y - (top + (ry + 0.5) * ch), dy2 = dy * dy, rowOff = ry * cols;
      for (let cx = cMin; cx <= cMax; cx++) {
        const dx = e.x - (left + (cx + 0.5) * cw), d2 = dx * dx + dy2;
        if (d2 <= cutoff) cells[rowOff + cx] += sign * Math.exp(-d2 * invSigmaSq);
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
