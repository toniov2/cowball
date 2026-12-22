import { runJob, type SimMatchSpec } from '../sim/tournament';

export interface SimWorkerRequest {
  id: number;
  spec?: SimMatchSpec;
}

export interface SimWorkerResponse {
  id: number;
  outcome?: ReturnType<typeof runJob>;
  error?: string;
}

self.onmessage = (ev: MessageEvent<SimWorkerRequest>) => {
  const { id, spec } = ev.data || { id: 0 };
  try {
    const outcome = runJob(spec);
    self.postMessage({ id, outcome } as SimWorkerResponse);
  } catch (err) {
    self.postMessage({ id, error: String(err) } as SimWorkerResponse);
  }
};
