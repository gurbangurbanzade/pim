import { z } from 'zod';

export const Max30Chars = z.string().max(30);
export type Max30Chars = z.infer<typeof Max30Chars>;
