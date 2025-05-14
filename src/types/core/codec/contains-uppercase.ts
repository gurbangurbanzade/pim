import { z } from 'zod';

export const ContainsUppercase = z.string().refine(s => /[A-Z]/.test(s));
export type ContainsUppercase = z.infer<typeof ContainsUppercase>;
