import { z } from 'zod';

export const PositiveIncrementalId = z.number().positive();
export type PositiveIncrementalId = z.infer<typeof PositiveIncrementalId>;
