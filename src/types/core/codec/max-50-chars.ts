import { z } from 'zod';

export const Max50Chars = z.string().max(50);
export type Max50Chars = z.infer<typeof Max50Chars>;
