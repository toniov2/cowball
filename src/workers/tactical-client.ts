import type { BallPredictionResult } from '../engine/ballistics';
import type {
  CowTacticalAdvice,
  TacticalFrameRequest,
  TacticalFrameResponse,
} from './tactical.worker';
import TacticalWorker from './tactical.worker?worker&inline';

export interface TacticalWorkerClientOptions {
  maxWorkers?: number;
}

/**
 * Multi-core Web Worker pool coordinator for tactical AI (dribble headings, off-ball runs),
 * spatial pitch-control influence grid, and ballistic prediction.
 */
export class TacticalWorkerClient {
  isWorkerActive = false;
  poolSize = 0;
  completedFrames = 0;
  droppedStale = 0;
  timeouts = 0;
  private workers: Worker[] = [];
  private inflightShards = 0;
  private inflightSince = 0;
  private readonly timeoutMs = 260;
  private seq = 0;
  private lastAppliedSeq = 0;
  private lastTickAt = 0;
  private lastInfluenceAt = 0;
  private adviceByIdx = new Map<number, CowTacticalAdvice>();
  private lastBallPred: BallPredictionResult | null = null;
  private lastInfluenceCells: Float32Array | null = null;
  private readonly outboundMsg: TacticalFrameRequest = {
    seq: 0,
    shardIndex: 0,
    shardCount: 1,
    wantBallAndGrid: true,
    left: 20,
    top: 10,
    right: 780,
    bottom: 440,
    ballX: 400,
    ballY: 225,
    ballVx: 0,
    ballVy: 0,
    ballH: 0,
    ballVh: 0,
    ballSpin: 0,
    ballTopspin: 0,
    windX: 0,
    windY: 0,
    weather: 'clear',
    wetness: 0,
    lowGrav: false,
    cows: [],
  };

  init(options?: TacticalWorkerClientOptions): void {
    if (this.isWorkerActive || typeof Worker === 'undefined') {
      return;
    }
    const hwCores =
      typeof navigator !== 'undefined' && Number.isFinite(navigator.hardwareConcurrency)
        ? navigator.hardwareConcurrency
        : 4;
    const defaultCap = hwCores >= 6 ? Math.min(4, Math.floor(hwCores / 2)) : hwCores >= 4 ? 2 : 1;
    const targetPool = Math.max(1, Math.min(4, options?.maxWorkers ?? defaultCap));

    try {
      for (let i = 0; i < targetPool; i++) {
        const w = new TacticalWorker();
        w.onmessage = (ev: MessageEvent<TacticalFrameResponse>) => {
          this.applyResponse(ev.data);
        };
        w.onerror = () => {
          this.workers = this.workers.filter((item) => item !== w);
          try {
            w.terminate();
          } catch {
            // noop
          }
          this.poolSize = this.workers.length;
          if (this.poolSize === 0) {
            this.inflightShards = 0;
            this.inflightSince = 0;
            this.isWorkerActive = false;
          }
        };
        this.workers.push(w);
      }
      this.poolSize = this.workers.length;
      this.isWorkerActive = this.poolSize > 0;
    } catch {
      this.dispose();
    }
  }

  /** Applies a sharded worker response while discarding stale packets from older sequences. */
  applyResponse(data: TacticalFrameResponse | null | undefined): boolean {
    if (this.inflightShards > 0) this.inflightShards--;
    if (this.inflightShards <= 0) {
      this.inflightShards = 0;
      this.inflightSince = 0;
    }
    if (!data) return false;
    const seq = typeof data.seq === 'number' ? data.seq : 0;
    if (seq < this.lastAppliedSeq) {
      this.droppedStale++;
      return false;
    }
    if (seq > this.lastAppliedSeq) {
      this.lastAppliedSeq = seq;
      this.completedFrames++;
    }
    if (data.ballPred) {
      this.lastBallPred = data.ballPred;
    }
    if (data.influenceCells && data.influenceCells.length > 0) {
      this.lastInfluenceCells = data.influenceCells;
      this.lastInfluenceAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    }
    if (Array.isArray(data.advice)) {
      for (let i = 0; i < data.advice.length; i++) {
        const item = data.advice[i];
        this.adviceByIdx.set(item.idx, item);
      }
    }
    return true;
  }

  evaluateFrame(req: Omit<TacticalFrameRequest, 'seq'>): void {
    const nWorkers = this.workers.length;
    if (!this.isWorkerActive || nWorkers === 0) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.inflightShards > 0) {
      if (this.inflightSince > 0 && now - this.inflightSince > this.timeoutMs) {
        this.inflightShards = 0;
        this.inflightSince = 0;
        this.timeouts++;
      } else {
        return;
      }
    }
    if (now - this.lastTickAt < 14) return; // ~70Hz parallel worker ticks synchronized with frame cadence
    this.lastTickAt = now;
    this.seq++;

    const activeShards = req.cows.length >= 6 && nWorkers > 1 ? Math.min(nWorkers, req.cows.length) : 1;
    const msg = this.outboundMsg;
    msg.seq = this.seq;
    msg.shardCount = activeShards;
    msg.left = req.left;
    msg.top = req.top;
    msg.right = req.right;
    msg.bottom = req.bottom;
    msg.ballX = req.ballX;
    msg.ballY = req.ballY;
    msg.ballVx = req.ballVx;
    msg.ballVy = req.ballVy;
    msg.ballH = req.ballH;
    msg.ballVh = req.ballVh;
    msg.ballSpin = req.ballSpin;
    msg.ballTopspin = req.ballTopspin;
    msg.windX = req.windX;
    msg.windY = req.windY;
    msg.weather = req.weather;
    msg.wetness = req.wetness;
    msg.lowGrav = req.lowGrav;
    msg.cows = req.cows;

    this.inflightShards = activeShards;
    this.inflightSince = now;
    for (let s = 0; s < activeShards; s++) {
      msg.shardIndex = s;
      msg.wantBallAndGrid = s === 0;
      try {
        this.workers[s].postMessage(msg);
      } catch {
        if (this.inflightShards > 0) this.inflightShards--;
      }
    }
    if (this.inflightShards <= 0) this.inflightSince = 0;
  }

  getAdvice(cowIdx: number): CowTacticalAdvice | undefined {
    return this.adviceByIdx.get(cowIdx);
  }

  getBallPrediction(): BallPredictionResult | null {
    return this.lastBallPred;
  }

  getInfluenceCells(maxAgeMs = 350): Float32Array | null {
    if (!this.lastInfluenceCells) return null;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastInfluenceAt > maxAgeMs) return null;
    return this.lastInfluenceCells;
  }

  getStats() {
    return {
      isWorkerActive: this.isWorkerActive,
      poolSize: this.poolSize,
      seq: this.seq,
      completedFrames: this.completedFrames,
      droppedStale: this.droppedStale,
      timeouts: this.timeouts,
      adviceCount: this.adviceByIdx.size,
    };
  }

  clear(): void {
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.lastInfluenceCells = null;
    this.inflightShards = 0;
    this.inflightSince = 0;
    this.lastAppliedSeq = this.seq;
  }

  dispose(): void {
    for (let i = 0; i < this.workers.length; i++) {
      try {
        this.workers[i].terminate();
      } catch {
        // noop
      }
    }
    this.workers.length = 0;
    this.poolSize = 0;
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.lastInfluenceCells = null;
    this.inflightShards = 0;
    this.inflightSince = 0;
    this.isWorkerActive = false;
  }
}
