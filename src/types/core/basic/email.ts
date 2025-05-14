import { z } from 'zod';

export const Email = z.object({
  email: z.string().email('Geçerli bir e-posta adresi giriniz.')
});

export type Email = z.infer<typeof Email>;
