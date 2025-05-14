import { z } from 'zod';

export const ContainsSpecialChar = z
  .string()
  .refine(s => /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/.test(s));

export type ContainsSpecialChar = z.infer<typeof ContainsSpecialChar>;
