import { z } from 'zod';

export const LetterAndSpace = z
  .string()
  .refine(s => /^[a-zA-ZçÇğĞıİöÖşŞüÜ]+(?:\s[a-zA-ZçÇğĞıİöÖşŞüÜ]+)*$/.test(s), {
    message:
      'Sadece harf ve boşluk içermelidir, özel karakterler veya sayılar kullanılamaz.'
  });

export type LetterAndSpace = z.infer<typeof LetterAndSpace>;
