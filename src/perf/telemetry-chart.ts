import uPlot from 'uplot';

export interface TelemetryChartHandle {
  pushSample(fps: number, frameMs: number): void;
  destroy(): void;
}

const CAP = 72;

/**
 * Lightweight uPlot canvas telemetry sparkline for live FPS & frame-time diagnostics.
 */
export function mountTelemetryChart(container: HTMLElement): TelemetryChartHandle {
  const xs = new Array<number>(CAP);
  const fpsArr = new Array<number>(CAP);
  const msArr = new Array<number>(CAP);
  for (let i = 0; i < CAP; i++) {
    xs[i] = i;
    fpsArr[i] = 60;
    msArr[i] = 16.6;
  }

  let tick = CAP;
  let plot: uPlot | null = null;

  try {
    const w = Math.max(180, Math.min(320, container.clientWidth || 236));
    const opts: uPlot.Options = {
      width: w,
      height: 68,
      cursor: { show: false },
      legend: { show: false },
      scales: {
        x: { time: false },
        y: { range: [0, 125] },
        ms: { range: [0, 50] },
      },
      axes: [
        { show: false },
        {
          show: true,
          size: 28,
          stroke: 'rgba(255,255,255,0.45)',
          grid: { stroke: 'rgba(255,255,255,0.08)', width: 1 },
          ticks: { show: false },
          font: '600 9px Manrope, sans-serif',
          values: (_u, vals) => vals.map((v) => String(Math.round(v))),
        },
      ],
      series: [
        {},
        {
          label: 'FPS',
          stroke: '#b8ff3d',
          width: 1.8,
          fill: 'rgba(184, 255, 61, 0.14)',
          scale: 'y',
        },
        {
          label: 'ms',
          stroke: '#38bdf8',
          width: 1.2,
          scale: 'ms',
        },
      ],
    };
    plot = new uPlot(opts, [xs, fpsArr, msArr], container);
  } catch {
    plot = null;
  }

  return {
    pushSample(fps: number, frameMs: number): void {
      const f = Math.max(0, Math.min(125, Number.isFinite(fps) ? fps : 60));
      const m = Math.max(0, Math.min(50, Number.isFinite(frameMs) ? frameMs : 16.6));
      xs.copyWithin(0, 1);
      xs[CAP - 1] = tick++;
      fpsArr.copyWithin(0, 1);
      fpsArr[CAP - 1] = f;
      msArr.copyWithin(0, 1);
      msArr[CAP - 1] = m;
      if (plot) {
        try {
          plot.setData([xs, fpsArr, msArr], true);
        } catch {
          // ignore transient resize errors
        }
      }
    },
    destroy(): void {
      if (plot) {
        try {
          plot.destroy();
        } catch {
          // ignore
        }
        plot = null;
      }
    },
  };
}
