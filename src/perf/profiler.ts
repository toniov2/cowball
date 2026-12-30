export interface PerfReport {
  frames: number;
  fps: number;
  avgMs: number;
  p95Ms: number;
  worstMs: number;
}

/** Collects frame times (ms). Pure, O(1) zero-allocation circular ring. */
export class FrameStats {
  private readonly buf: Float64Array;
  private readonly scratch: Float64Array;
  private head = 0;
  private count = 0;
  private sum = 0;

  constructor(cap = 240) {
    const size = Math.max(1, cap);
    this.buf = new Float64Array(size);
    this.scratch = new Float64Array(size);
  }

  push(ms: number): void {
    const size = this.buf.length;
    if (this.count === size) {
      this.sum -= this.buf[this.head]!;
    } else {
      this.count++;
    }
    this.buf[this.head] = ms;
    this.sum += ms;
    this.head = (this.head + 1) % size;
  }

  report(): PerfReport {
    const n = this.count;
    if (!n) return { frames: 0, fps: 0, avgMs: 0, p95Ms: 0, worstMs: 0 };
    const size = this.buf.length;
    const scratch = this.scratch;
    if (n < size) {
      scratch.set(this.buf.subarray(0, n), 0);
    } else {
      scratch.set(this.buf, 0);
    }
    const view = scratch.subarray(0, n);
    view.sort();
    const avg = this.sum / n;
    return {
      frames: n,
      fps: 1000 / avg,
      avgMs: avg,
      p95Ms: view[Math.min(n - 1, Math.floor(n * 0.95))]!,
      worstMs: view[n - 1]!,
    };
  }

  clear(): void {
    this.head = 0;
    this.count = 0;
    this.sum = 0;
  }
}

export interface RendererInfoLike {
  render?: { calls?: number; triangles?: number };
  memory?: { geometries?: number; textures?: number };
}

/** Measures real frame intervals; yields its fallback rAF loop once legacy core drives recordFrame(). */
export class Profiler {
  readonly stats = new FrameStats();
  private last = 0;
  private started = false;
  private rafId = 0;
  private externalFed = false;
  /** Resolved lazily: the legacy core creates its renderer after Three.js has loaded, which can be later than this module. */
  getRenderer: () => { info?: RendererInfoLike } | null | undefined = () => null;

  recordFrame(ms: number): void {
    if (!this.externalFed) {
      this.externalFed = true;
      if (this.rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    }
    if (ms > 0 && ms < 1000) this.stats.push(ms);
  }

  start(): void {
    if (this.started || this.externalFed || typeof requestAnimationFrame !== 'function') return;
    this.started = true;
    const tick = (now: number) => {
      if (this.externalFed) {
        this.rafId = 0;
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        this.last = 0;
      } else {
        if (this.last) {
          const dt = now - this.last;
          if (dt > 0 && dt < 1000) this.stats.push(dt);
        }
        this.last = now;
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  snapshot() {
    const info = this.getRenderer()?.info;
    const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    return {
      ...this.stats.report(),
      drawCalls: info?.render?.calls ?? null,
      triangles: info?.render?.triangles ?? null,
      geometries: info?.memory?.geometries ?? null,
      textures: info?.memory?.textures ?? null,
      heapMB: mem ? Math.round(mem.usedJSHeapSize / 1048576) : null,
    };
  }
}
