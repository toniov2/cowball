import type { BallPredictionResult } from '../engine/ballistics';
import type { CowTacticalAdvice, TacticalFrameRequest, TacticalFrameResponse } from './tactical.worker';
import TacticalWorker from './tactical.worker?worker&inline';

export interface TacticalWorkerClientOptions {
  maxWorkers?: number;
}

/** Multi-core Web Worker pool coordinator for tactical AI, pitch-control grid, and ballistics. */
export class TacticalWorkerClient {
  isWorkerActive = false;
  poolSize = 0;
  completedFrames = 0;
  droppedStale = 0;
  timeouts = 0;
  private workers: Worker[] = [];
  private inflightShards = 0;
  private inflightSeq = 0;
  private inflightSince = 0;
  private seq = 0;
  private lastAppliedSeq = 0;
  private lastInfluenceAt = 0;
  private adviceByIdx = new Map<number, CowTacticalAdvice>();
  private lastBallPred: BallPredictionResult | null = null;
  private lastInfluenceCells: Float32Array | null = null;
  private readonly msg: TacticalFrameRequest = {
    seq: 0, shardIndex: 0, shardCount: 1, wantBallAndGrid: true,
    left: 20, top: 10, right: 780, bottom: 440,
    ballX: 400, ballY: 225, ballVx: 0, ballVy: 0, ballH: 0, ballVh: 0,
    ballSpin: 0, ballTopspin: 0, windX: 0, windY: 0, weather: 'clear', wetness: 0, lowGrav: false,
    cows: [],
  };

  init(options?: TacticalWorkerClientOptions): void {
    if (this.isWorkerActive || typeof Worker === 'undefined') return;
    const hw = typeof navigator !== 'undefined' && Number.isFinite(navigator.hardwareConcurrency)
      ? navigator.hardwareConcurrency : 4;
    const targetPool = Math.max(1, Math.min(6, options?.maxWorkers ?? hw));
    try {
      for (let i = 0; i < targetPool; i++) {
        const w = new TacticalWorker();
        w.onmessage = (ev: MessageEvent<TacticalFrameResponse>) => { this.applyResponse(ev.data); };
        w.onerror = () => {
          this.workers = this.workers.filter((item) => item !== w);
          try { w.terminate(); } catch { /* noop */ }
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

  applyResponse(data: TacticalFrameResponse | null | undefined): boolean {
    if (!data) {
      if (this.inflightShards > 0 && --this.inflightShards <= 0) this.inflightSince = 0;
      return false;
    }
    const seq = typeof data.seq === 'number' ? data.seq : 0;
    if (seq === this.inflightSeq && this.inflightShards > 0) {
      this.inflightShards--;
      if (this.inflightShards <= 0) {
        this.inflightShards = 0;
        this.inflightSince = 0;
      }
    }
    if (seq < this.lastAppliedSeq || (this.inflightSeq > 0 && seq < this.inflightSeq)) {
      this.droppedStale++;
      return false;
    }
    if (seq > this.lastAppliedSeq) {
      this.lastAppliedSeq = seq;
      this.completedFrames++;
    }
    if (data.ballPred) this.lastBallPred = data.ballPred;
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
      if (this.inflightSince > 0 && now - this.inflightSince > 220) {
        this.inflightShards = 0;
        this.inflightSince = 0;
        this.timeouts++;
      } else {
        return;
      }
    }
    this.seq++;
    this.inflightSeq = this.seq;
    const activeShards = req.cows.length >= 2 && nWorkers > 1 ? Math.min(nWorkers, req.cows.length) : 1;
    const m = Object.assign(this.msg, req);
    m.seq = this.seq;
    m.shardCount = activeShards;

    this.inflightShards = activeShards;
    this.inflightSince = now;
    for (let s = 0; s < activeShards; s++) {
      m.shardIndex = s;
      m.wantBallAndGrid = s === 0;
      try {
        this.workers[s].postMessage(m);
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
    return now - this.lastInfluenceAt > maxAgeMs ? null : this.lastInfluenceCells;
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

  private resetResults(): void {
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.lastInfluenceCells = null;
    this.inflightShards = 0;
    this.inflightSince = 0;
  }

  clear(): void {
    this.resetResults();
    this.inflightSeq = this.seq;
    this.lastAppliedSeq = this.seq;
  }

  dispose(): void {
    for (let i = 0; i < this.workers.length; i++) {
      try { this.workers[i].terminate(); } catch { /* noop */ }
    }
    this.workers.length = 0;
    this.poolSize = 0;
    this.resetResults();
    this.isWorkerActive = false;
  }
}
