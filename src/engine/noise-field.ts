import { createNoise2D, type NoiseFunction2D } from 'simplex-noise';
import { Rng } from '../core/rng';

export interface WindGustSample {
  x: number;
  y: number;
  speed: number;
}

export class NoiseField {
  private readonly noise2D: NoiseFunction2D;
  private readonly windOut: WindGustSample = { x: 0, y: 0, speed: 0 };

  constructor(seed = 27012026) {
    const rng = new Rng(seed);
    this.noise2D = createNoise2D(() => rng.next());
  }

  sample2D(x: number, y: number): number {
    return this.noise2D(x, y);
  }

  windGust(t: number, amp = 1, scale = 1): WindGustSample {
    const tt = t * 0.14 * scale;
    const n1 = this.noise2D(tt, 1.37);
    const n2 = this.noise2D(tt * 1.31 + 19.7, 7.11);
    const mag = Math.max(0.15, (0.65 + 0.35 * this.noise2D(tt * 0.55, 31.4)) * amp);
    const x = n1 * mag;
    const y = n2 * mag;
    this.windOut.x = x;
    this.windOut.y = y;
    this.windOut.speed = Math.sqrt(x * x + y * y) + 1e-4;
    return this.windOut;
  }

  generateLut(size = 32): Float32Array {
    const n = Math.max(2, size | 0);
    const out = new Float32Array(n * n);
    const inv = 1 / n;
    for (let y = 0; y < n; y++) {
      const ny = y * inv * 4;
      const row = y * n;
      for (let x = 0; x < n; x++) {
        out[row + x] = 0.5 + 0.5 * this.noise2D(x * inv * 4, ny);
      }
    }
    return out;
  }
}
