import type { BallPredictionResult } from '../engine/ballistics';
import type {
  CowTacticalAdvice,
  TacticalFrameRequest,
  TacticalFrameResponse,
} from './tactical.worker';
import TacticalWorker from './tactical.worker?worker&inline';

export interface TacticalWorkerClientOptions {
  enabled?: boolean;
}

/**
 * Background coordinator for tactical AI (dribble headings, off-ball runs) and ballistics prediction.
 * Runs in a dedicated Web Worker (inlined in production single-file builds) and degrades gracefully offline/headless.
 */
export class TacticalWorkerClient {
  isWorkerActive = false;
  droppedStale = 0;
  timeouts = 0;
  private worker: Worker | null = null;
  private inflight = false;
  private inflightSince = 0;
  private readonly timeoutMs = 450;
  private seq = 0;
  private lastAppliedSeq = 0;
  private lastTickAt = 0;
  private adviceByIdx = new Map<number, CowTacticalAdvice>();
  private lastBallPred: BallPredictionResult | null = null;

  init(): void {
    if (this.isWorkerActive || typeof Worker === 'undefined') {
      return;
    }
    try {
      const w = new TacticalWorker();
      w.onmessage = (ev: MessageEvent<TacticalFrameResponse>) => {
        this.applyResponse(ev.data);
      };
      w.onerror = () => {
        this.inflight = false;
        this.inflightSince = 0;
        this.isWorkerActive = false;
      };
      this.worker = w;
      this.isWorkerActive = true;
    } catch {
      this.isWorkerActive = false;
      this.worker = null;
    }
  }

  /** Applies a worker response while discarding stale out-of-order packets. */
  applyResponse(data: TacticalFrameResponse | null | undefined): boolean {
    this.inflight = false;
    this.inflightSince = 0;
    if (!data) return false;
    if (typeof data.seq === 'number' && data.seq < this.lastAppliedSeq) {
      this.droppedStale++;
      return false;
    }
    if (typeof data.seq === 'number') {
      this.lastAppliedSeq = data.seq;
    }
    this.lastBallPred = data.ballPred;
    this.adviceByIdx.clear();
    for (let i = 0; i < data.advice.length; i++) {
      const item = data.advice[i];
      this.adviceByIdx.set(item.idx, item);
    }
    return true;
  }

  evaluateFrame(req: Omit<TacticalFrameRequest, 'seq'>): void {
    if (!this.isWorkerActive || !this.worker) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.inflight) {
      if (this.inflightSince > 0 && now - this.inflightSince > this.timeoutMs) {
        this.inflight = false;
        this.inflightSince = 0;
        this.timeouts++;
      } else {
        return;
      }
    }
    if (now - this.lastTickAt < 32) return; // ~30Hz async tactical updates without saturating message channel
    this.lastTickAt = now;
    this.inflight = true;
    this.inflightSince = now;
    this.seq++;
    try {
      this.worker.postMessage({ ...req, seq: this.seq } as TacticalFrameRequest);
    } catch {
      this.inflight = false;
      this.inflightSince = 0;
    }
  }

  getAdvice(cowIdx: number): CowTacticalAdvice | undefined {
    return this.adviceByIdx.get(cowIdx);
  }

  getBallPrediction(): BallPredictionResult | null {
    return this.lastBallPred;
  }

  clear(): void {
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.inflight = false;
    this.inflightSince = 0;
    this.lastAppliedSeq = this.seq;
  }

  dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.inflight = false;
    this.inflightSince = 0;
    this.isWorkerActive = false;
  }
}
