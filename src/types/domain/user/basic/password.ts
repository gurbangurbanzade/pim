import { z } from 'zod';

export const Password = z.object({
  password: z.string().min(6)
});

export type Password = z.infer<typeof Password>;
