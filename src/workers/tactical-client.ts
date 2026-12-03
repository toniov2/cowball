import type { BallPredictionResult } from '../engine/ballistics';
import type {
  CowTacticalAdvice,
  TacticalFrameRequest,
  TacticalFrameResponse,
} from './tactical.worker';

export interface TacticalWorkerClientOptions {
  enabled?: boolean;
}

/**
 * Background coordinator for tactical AI (dribble headings, off-ball runs) and ballistics prediction.
 * Runs in a dedicated Web Worker and degrades gracefully offline/headless.
 */
export class TacticalWorkerClient {
  isWorkerActive = false;
  private worker: Worker | null = null;
  private inflight = false;
  private seq = 0;
  private lastTickAt = 0;
  private adviceByIdx = new Map<number, CowTacticalAdvice>();
  private lastBallPred: BallPredictionResult | null = null;

  init(): void {
    if (this.isWorkerActive || typeof Worker === 'undefined') {
      return;
    }
    try {
      const w = new Worker(new URL('./tactical.worker.ts', import.meta.url), {
        type: 'module',
      });
      w.onmessage = (ev: MessageEvent<TacticalFrameResponse>) => {
        this.inflight = false;
        const data = ev.data;
        if (!data) return;
        this.lastBallPred = data.ballPred;
        this.adviceByIdx.clear();
        for (let i = 0; i < data.advice.length; i++) {
          const item = data.advice[i];
          this.adviceByIdx.set(item.idx, item);
        }
      };
      w.onerror = () => {
        this.inflight = false;
        this.isWorkerActive = false;
      };
      this.worker = w;
      this.isWorkerActive = true;
    } catch {
      this.isWorkerActive = false;
      this.worker = null;
    }
  }

  evaluateFrame(req: Omit<TacticalFrameRequest, 'seq'>): void {
    if (!this.isWorkerActive || !this.worker || this.inflight) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (now - this.lastTickAt < 32) return; // ~30Hz async tactical updates without saturating message channel
    this.lastTickAt = now;
    this.inflight = true;
    this.seq++;
    try {
      this.worker.postMessage({ ...req, seq: this.seq } as TacticalFrameRequest);
    } catch {
      this.inflight = false;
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
  }

  dispose(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.adviceByIdx.clear();
    this.lastBallPred = null;
    this.inflight = false;
    this.isWorkerActive = false;
  }
}
