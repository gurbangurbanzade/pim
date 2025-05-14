import { z } from 'zod';

export const ContainsDigit = z.string().refine(s => /\d/.test(s));
export type ContainsDigit = z.infer<typeof ContainsDigit>;
