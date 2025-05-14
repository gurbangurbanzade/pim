import { z } from 'zod';

export const Min2Chars = z
  .string()
  .min(2, { message: 'Metin en az 2 karakter içermelidir.' });
export type Min2Chars = z.infer<typeof Min2Chars>;
