// @TODO: To be identified with Zod
import { z } from 'zod';

import { Name } from '@/types/core/basic';

export const Channel = z
  .object({
    id: z.number(),
    type: z.string(),
    isActive: z.boolean(),
    orderUpdateDate: z.string().nullable(),
    stockUpdateDate: z.string().nullable(),
    createdAt: z.string(),
    updatedAt: z.string(),
    deletedAt: z.string().nullable()
  })
  .merge(Name);

export type Channel = z.infer<typeof Channel>;
