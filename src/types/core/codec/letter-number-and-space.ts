import { z } from 'zod';

export const LetterNumberAndSpace = z
  .string()
  .refine(s => /[a-zA-Z0-9\s]+/.test(s), {
    params: { i18n: 'letter-number-and-space' }
  })
export type LetterNumberAndSpace = z.infer<typeof LetterNumberAndSpace>;
