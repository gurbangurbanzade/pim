import { z } from 'zod';

export const ContainsLowercase = z.string().refine(s => /[a-z]+/.test(s), {
  message: 'Sadece harf, rakam ve boşluk içerebilir.'
});
export type ContainsLowercase = z.infer<typeof ContainsLowercase>;
