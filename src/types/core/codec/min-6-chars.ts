import { z } from 'zod';

export const Min6Chars = z.string().min(6);
export type Min6Chars = z.infer<typeof Min6Chars>;
