import {
  computeInfluenceGrid,
  predictBallTrajectory,
  sampleInfluenceGrid,
  type BallPredictionResult,
  type BallStateInput,
  type GridEntity,
} from '../engine/ballistics';

export interface WorkerCowSnapshot {
  idx: number;
  team: 0 | 1;
  role: 'gk' | 'df' | 'mf' | 'fw';
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeY: number;
  hasBall: boolean;
}

export interface TacticalFrameRequest {
  seq: number;
  shardIndex?: number;
  shardCount?: number;
  wantBallAndGrid?: boolean;
  left: number;
  top: number;
  right: number;
  bottom: number;
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  ballH: number;
  ballVh: number;
  ballSpin: number;
  ballTopspin: number;
  windX: number;
  windY: number;
  weather: string;
  wetness: number;
  lowGrav: boolean;
  cows: WorkerCowSnapshot[];
}

export interface CowTacticalAdvice {
  idx: number;
  dribbleDx: number;
  dribbleDy: number;
  runX: number;
  runY: number;
}

export interface TacticalFrameResponse {
  seq: number;
  shardIndex: number;
  shardCount: number;
  advice: CowTacticalAdvice[];
  ballPred: BallPredictionResult | null;
  influenceCells?: Float32Array | null;
}

const HEADING_OFFSETS = [0, 0.34, -0.34, 0.72, -0.72, 1.12, -1.12];
const RUN_LANES: ReadonlyArray<readonly [number, number]> = [
  [85, -0.78], [95, -0.38], [105, 0], [95, 0.38], [85, 0.78],
  [155, -0.68], [165, -0.26], [165, 0.26], [155, 0.68],
];
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

function evalDribble(
  c: WorkerCowSnapshot,
  opps: WorkerCowSnapshot[],
  req: TacticalFrameRequest,
  grid: ReturnType<typeof computeInfluenceGrid>,
): { dx: number; dy: number } {
  const goalX = c.team === 0 ? req.right : req.left;
  const goalY = (req.top + req.bottom) * 0.5;
  const teamSign = c.team === 0 ? 1 : -1;
  const gdx = goalX - c.x, gdy = goalY - c.y;
  const baseAngle = Math.atan2(gdy, gdx), step = 92, beforeGoal = Math.hypot(gdx, gdy);
  let bestScore = -Infinity, bestDx = Math.cos(baseAngle), bestDy = Math.sin(baseAngle);

  for (let ai = 0; ai < HEADING_OFFSETS.length; ai++) {
    const off = HEADING_OFFSETS[ai], ang = baseAngle + off;
    const dx = Math.cos(ang), dy = Math.sin(ang), px = c.x + dx * step, py = c.y + dy * step;
    const progress = (beforeGoal - Math.hypot(goalX - px, goalY - py)) / step;
    let nearestSq = 999 * 999, blocked = false, pressureAhead = 0;
    for (let i = 0; i < opps.length; i++) {
      const o = opps[i];
      const ex = o.x - px, ey = o.y - py;
      const endSq = ex * ex + ey * ey;
      if (endSq < nearestSq) nearestSq = endSq;
      const t = clamp(((o.x - c.x) * dx + (o.y - c.y) * dy) / step, 0, 1);
      const lx = c.x + dx * step * t - o.x;
      const ly = c.y + dy * step * t - o.y;
      const nearSq = lx * lx + ly * ly;
      const br = o.role === 'gk' ? 20 : 31;
      if (t > 0.08 && t < 0.98 && nearSq < br * br) blocked = true;
      if (t > 0.15 && t < 0.8 && nearSq < 3025) pressureAhead += (55 - Math.sqrt(nearSq)) / 55;
    }
    let edgePenalty = 0;
    if (py < req.top + 36) edgePenalty += ((req.top + 36 - py) / 36) * 0.85;
    if (py > req.bottom - 36) edgePenalty += ((py - (req.bottom - 36)) / 36) * 0.85;
    if (px < req.left + 25 || px > req.right - 25) edgePenalty += Math.abs(py - goalY) > 62 ? 0.55 : 0.25;
    const score =
      progress * 1.12 +
      clamp(Math.sqrt(nearestSq) / 120, 0, 1) * 0.64 +
      clamp(sampleInfluenceGrid(grid, px, py) * teamSign * 0.14, -0.18, 0.22) -
      (blocked ? 1.25 : 0) -
      Math.min(0.85, pressureAhead * 0.32) -
      edgePenalty -
      Math.abs(off) * 0.11;
    if (score > bestScore) { bestScore = score; bestDx = dx; bestDy = dy; }
  }
  return { dx: bestDx, dy: bestDy };
}

function evalOffBallRun(
  c: WorkerCowSnapshot,
  opps: WorkerCowSnapshot[],
  oppLineX: number,
  req: TacticalFrameRequest,
): { x: number; y: number } {
  const inside = c.team === 1 ? -1 : 1;
  const goalX = c.team === 0 ? req.right : req.left;
  const goalY = (req.top + req.bottom) * 0.5;
  const halfSpan = Math.max(80, (req.bottom - req.top) * 0.5);
  const maxSafeX = inside > 0 ? Math.min(req.right - 22, oppLineX - 8) : Math.max(req.left + 22, oppLineX + 8);
  let bestX = clamp(req.ballX + inside * 95, req.left + 24, req.right - 24);
  let bestY = clamp(c.homeY, req.top + 24, req.bottom - 24);
  let bestScore = -Infinity;

  for (let i = 0; i < RUN_LANES.length; i++) {
    const [fwd, latRatio] = RUN_LANES[i];
    let px = req.ballX + inside * fwd;
    px = clamp(inside > 0 ? Math.min(px, maxSafeX) : Math.max(px, maxSafeX), req.left + 26, req.right - 26);
    const py = clamp((goalY + latRatio * halfSpan * 0.82) * 0.68 + c.homeY * 0.32, req.top + 26, req.bottom - 26);
    const lx = px - req.ballX, ly = py - req.ballY, invL2 = 1 / (lx * lx + ly * ly || 1);
    let minOppSq = 999 * 999, laneBlocked = false;
    for (let oi = 0; oi < opps.length; oi++) {
      const o = opps[oi];
      if (o.role === 'gk') continue;
      const ox = o.x - px, oy = o.y - py;
      const dSq = ox * ox + oy * oy;
      if (dSq < minOppSq) minOppSq = dSq;
      if (!laneBlocked) {
        const t = clamp(((o.x - req.ballX) * lx + (o.y - req.ballY) * ly) * invL2, 0, 1);
        if (t > 0.1 && t < 0.94) {
          const bx = req.ballX + lx * t - o.x, by = req.ballY + ly * t - o.y;
          if (bx * bx + by * by < 676) laneBlocked = true;
        }
      }
    }
    const halfSpace = Math.abs(py - goalY) > halfSpan * 0.18 && Math.abs(py - goalY) < halfSpan * 0.62 ? 0.35 : 0;
    const behindLine = (inside > 0 && px >= oppLineX - 24) || (inside < 0 && px <= oppLineX + 24) ? 0.32 : 0;
    const score =
      clamp(Math.sqrt(minOppSq) / 110, 0, 1.2) * 0.85 + halfSpace + behindLine +
      (Math.abs(py - req.ballY) > 48 ? 0.25 : -0.15) + (c.role === 'fw' ? 0.25 : 0.08) -
      Math.hypot(goalX - px, goalY - py) * 0.0014 - Math.hypot(px - c.x, py - c.y) * 0.0022 -
      (laneBlocked ? 0.52 : 0);
    if (score > bestScore) { bestScore = score; bestX = px; bestY = py; }
  }
  return { x: bestX, y: bestY };
}

const gridEntities: GridEntity[] = [];
const entityPool: GridEntity[] = [];
const influenceScratch = new Float32Array(12 * 8);
const team0: WorkerCowSnapshot[] = [];
const team1: WorkerCowSnapshot[] = [];
const adviceBuf: CowTacticalAdvice[] = [];
const ballInput: BallStateInput = {
  x: 0, y: 0, vx: 0, vy: 0, h: 0, vh: 0, spin: 0, windX: 0, windY: 0,
  weather: 'clear', lowGrav: false, left: 0, top: 0, right: 0, bottom: 0,
};

self.onmessage = (ev: MessageEvent<TacticalFrameRequest>) => {
  const req = ev.data;
  if (!req || !Array.isArray(req.cows)) return;
  const shardIndex = Math.max(0, req.shardIndex || 0);
  const shardCount = Math.max(1, req.shardCount || 1);
  const wantBallAndGrid = req.wantBallAndGrid !== false;

  gridEntities.length = req.cows.length;
  team0.length = 0;
  team1.length = 0;
  let line0 = req.right, line1 = req.left;

  for (let i = 0; i < req.cows.length; i++) {
    const c = req.cows[i];
    let slot = entityPool[i];
    if (!slot) slot = entityPool[i] = { x: 0, y: 0, team: 0, role: 'fw' };
    slot.x = c.x; slot.y = c.y; slot.team = c.team; slot.role = c.role;
    gridEntities[i] = slot;
    if (c.team === 0) { team0.push(c); if (c.role !== 'gk' && c.x < line0) line0 = c.x; }
    else { team1.push(c); if (c.role !== 'gk' && c.x > line1) line1 = c.x; }
  }

  const grid = computeInfluenceGrid(
    gridEntities, req.left, req.top, req.right - req.left, req.bottom - req.top, 12, 8, influenceScratch,
  );

  let ballPred: BallPredictionResult | null = null;
  if (wantBallAndGrid) {
    Object.assign(ballInput, {
      x: req.ballX, y: req.ballY, vx: req.ballVx, vy: req.ballVy,
      h: req.ballH, vh: req.ballVh, spin: req.ballSpin, windX: req.windX, windY: req.windY,
      weather: req.weather, lowGrav: req.lowGrav, left: req.left, top: req.top, right: req.right, bottom: req.bottom,
    });
    ballPred = predictBallTrajectory(ballInput, 42, 3);
  }

  adviceBuf.length = 0;
  for (let i = shardIndex; i < req.cows.length; i += shardCount) {
    const c = req.cows[i];
    if (c.role === 'gk') continue;
    const opps = c.team === 0 ? team1 : team0;
    const drib = evalDribble(c, opps, req, grid);
    const run = evalOffBallRun(c, opps, c.team === 0 ? line1 : line0, req);
    adviceBuf.push({ idx: c.idx, dribbleDx: drib.dx, dribbleDy: drib.dy, runX: run.x, runY: run.y });
  }
  const advice = adviceBuf;

  if (wantBallAndGrid) {
    const xferGrid = new Float32Array(grid.cells);
    (self as unknown as { postMessage(msg: unknown, transfer: Transferable[]): void }).postMessage(
      { seq: req.seq, shardIndex, shardCount, advice, ballPred, influenceCells: xferGrid } as TacticalFrameResponse,
      [xferGrid.buffer],
    );
  } else {
    self.postMessage({ seq: req.seq, shardIndex, shardCount, advice, ballPred: null } as TacticalFrameResponse);
  }
};
