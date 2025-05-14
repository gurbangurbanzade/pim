import { z } from 'zod';

export const Min12Chars = z.string().min(12);
export type Min12Chars = z.infer<typeof Min12Chars>;
