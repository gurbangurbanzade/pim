import { z } from 'zod';

import { CreatedAt, Name, UpdatedAt } from '@/types/core/basic';

export const Sensitive = z
  .object({
    id: z.number(),
    apiUrl: z
      .string()
      .min(10, { message: 'API URL en az 10 karakterden olusmalıdır' }),
    apiKey: z
      .string()
      .min(10, { message: 'API Key en az 10 karakterden olusmalıdır' }),
    apiSecret: z
      .string()
      .min(10, { message: 'API Secret en az 10 karakterden olusmalıdır' }),
    orderUpdateDate: z.string().nullable(),
    stockUpdateDate: z.string().nullable(),
    deletedAt: z.string().nullable()
  })
  .merge(Name)
  .merge(CreatedAt)
  .merge(UpdatedAt);

export type Sensitive = z.infer<typeof Sensitive>;
