import { runJob, type SimMatchOutcome, type SimMatchSpec } from '../sim/tournament';
import type { SimWorkerRequest, SimWorkerResponse } from './sim.worker';
import SimWorker from './sim.worker?worker&inline';

export interface SimClient {
  simulateMatch(spec?: SimMatchSpec): Promise<SimMatchOutcome>;
  dispose?(): void;
}

export function createSimClient(): SimClient {
  let worker: Worker | null = null;
  let nextId = 1;
  const pending = new Map<number, { resolve: (v: SimMatchOutcome) => void; spec?: SimMatchSpec }>();

  const ensureWorker = (): Worker | null => {
    if (worker) return worker;
    if (typeof Worker === 'undefined') return null;
    try {
      const w = new SimWorker();
      w.onmessage = (ev: MessageEvent<SimWorkerResponse>) => {
        const msg = ev.data;
        if (!msg) return;
        const job = pending.get(msg.id);
        if (!job) return;
        pending.delete(msg.id);
        if (msg.outcome) job.resolve(msg.outcome);
        else job.resolve(runJob(job.spec));
      };
      w.onerror = () => {
        worker = null;
        for (const [id, job] of pending.entries()) {
          pending.delete(id);
          job.resolve(runJob(job.spec));
        }
      };
      worker = w;
      return worker;
    } catch {
      return null;
    }
  };

  return {
    simulateMatch(spec?: SimMatchSpec): Promise<SimMatchOutcome> {
      const w = ensureWorker();
      if (!w) {
        return Promise.resolve(runJob(spec));
      }
      return new Promise((resolve) => {
        const id = nextId++;
        pending.set(id, { resolve, spec });
        try {
          w.postMessage({ id, spec } as SimWorkerRequest);
        } catch {
          pending.delete(id);
          resolve(runJob(spec));
        }
      });
    },
    dispose() {
      if (worker) {
        try {
          worker.terminate();
        } catch {
          // noop
        }
        worker = null;
      }
      pending.clear();
    },
  };
}
