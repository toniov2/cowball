import { runJob, type SimMatchOutcome, type SimMatchSpec } from '../sim/tournament';

export interface SimClient {
  simulateMatch(spec?: SimMatchSpec): Promise<SimMatchOutcome>;
}

export function createSimClient(): SimClient {
  return {
    async simulateMatch(spec?: SimMatchSpec): Promise<SimMatchOutcome> {
      return runJob(spec);
    },
  };
}
