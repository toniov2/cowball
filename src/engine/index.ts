import { createScratchMathPool, RingBufferPool } from './math-pool';
import {
  evaluateSectorsBatch,
  evaluateSectorVisibility,
  FlatbushSectorIndex,
  SpatialHashGrid2D,
  type SectorBoundsItem,
} from './spatial-index';
import { NoiseField } from './noise-field';
import {
  computeInfluenceGrid,
  predictBallTrajectory,
  sampleInfluenceGrid,
  type BallPredictionResult,
  type BallStateInput,
  type GridEntity,
  type InfluenceGridResult,
} from './ballistics';
import { TacticalWorkerClient } from '../workers/tactical-client';
import { mountTelemetryChart, type TelemetryChartHandle } from '../perf/telemetry-chart';
import { fireCelebrationConfetti } from '../ui/confetti-fx';

export function createCowballEngine() {
  const math = createScratchMathPool();
  const noise = new NoiseField(27012026);
  const tacticalWorker = new TacticalWorkerClient();
  const influenceCells = new Float32Array(12 * 8);
  let lastInfluenceGrid: InfluenceGridResult = {
    cols: 12,
    rows: 8,
    left: 20,
    top: 10,
    width: 760,
    height: 430,
    cells: influenceCells,
  };
  let entityGrid = new SpatialHashGrid2D(-120, -120, 960, 620, 52, 64);
  let sectorIndex = new FlatbushSectorIndex([]);

  function rebuildEntityGrid(
    entities: readonly GridEntity[],
    left: number,
    top: number,
    width: number,
    height: number,
  ): SpatialHashGrid2D {
    if (
      Math.abs(lastInfluenceGrid.left - left) > 10 ||
      Math.abs(lastInfluenceGrid.width - width) > 20
    ) {
      entityGrid = new SpatialHashGrid2D(
        left - 140,
        top - 120,
        left + width + 140,
        top + height + 120,
        52,
        Math.max(48, entities.length + 16),
      );
    }
    entityGrid.rebuild(entities);
    return entityGrid;
  }

  function queryNearbyEntities(x: number, y: number, radius: number, out?: number[]): number[] {
    return entityGrid.queryRadius(x, y, radius, out);
  }

  function applyWorkerInfluence(
    cells: Float32Array,
    left: number,
    top: number,
    width: number,
    height: number,
  ): InfluenceGridResult {
    if (cells && cells.length === influenceCells.length) {
      influenceCells.set(cells);
    }
    lastInfluenceGrid.left = left;
    lastInfluenceGrid.top = top;
    lastInfluenceGrid.width = width;
    lastInfluenceGrid.height = height;
    return lastInfluenceGrid;
  }

  function updateInfluenceSync(
    entities: readonly GridEntity[],
    left: number,
    top: number,
    width: number,
    height: number,
  ): InfluenceGridResult {
    lastInfluenceGrid = computeInfluenceGrid(
      entities,
      left,
      top,
      width,
      height,
      12,
      8,
      influenceCells,
    );
    return lastInfluenceGrid;
  }

  function samplePitchControl(x: number, y: number): number {
    return sampleInfluenceGrid(lastInfluenceGrid, x, y);
  }

  function setStadiumSectors(items: SectorBoundsItem[]): FlatbushSectorIndex {
    sectorIndex = new FlatbushSectorIndex(items);
    return sectorIndex;
  }

  return {
    version: '62.0',
    math,
    noise,
    tacticalWorker,
    RingBufferPool,
    SpatialHashGrid2D,
    FlatbushSectorIndex,
    rebuildEntityGrid,
    queryNearbyEntities,
    applyWorkerInfluence,
    updateInfluenceSync,
    samplePitchControl,
    setStadiumSectors,
    getSectorIndex: () => sectorIndex,
    evaluateSectorVisibility,
    evaluateSectorsBatch,
    predictBallTrajectory: (
      input: BallStateInput,
      horizonTicks?: number,
      stepTicks?: number,
      out?: BallPredictionResult,
    ) => predictBallTrajectory(input, horizonTicks, stepTicks, out),
    mountTelemetryChart: (container: HTMLElement): TelemetryChartHandle =>
      mountTelemetryChart(container),
    fireConfetti: fireCelebrationConfetti,
  };
}

export type CowballEngineApi = ReturnType<typeof createCowballEngine>;

