import { z } from 'zod';

const SaveBaseSchema = z
  .object({
    v: z.number().optional(),
    lang: z.string().optional(),
    gfx: z.string().optional(),
  })
  .passthrough();

export type SaveMigrationResult =
  | { ok: true; save: Record<string, unknown> }
  | { ok: false; error: string };

export function migrate(raw: unknown): SaveMigrationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'Invalid save payload: expected object' };
  }
  const parsed = SaveBaseSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Invalid save schema' };
  }
  const save: Record<string, unknown> = { ...parsed.data };
  if (typeof save.v !== 'number') {
    save.v = 1;
  }
  return { ok: true, save };
}
