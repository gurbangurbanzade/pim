import { z } from 'zod';

import { CreatedAt, Email, Name } from '@/types/core/basic';
import { Min2Chars, PositiveIncrementalId } from '@/types/core/codec';

import { Password } from './basic';

export const UserFilter = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  username: z.string().optional(),
  roleId: z.number().optional(),
  status: z.boolean().optional(),
  page: z.number().optional(),
  limit: z.number().optional(),
  sort: z.string().optional(),
  order: z.enum(['asc', 'desc']).optional()
});
export type UserFilter = z.infer<typeof UserFilter>;

export const UserRole = z
  .object({
    id: PositiveIncrementalId
  })
  .merge(Name)
  .merge(CreatedAt);
export type UserRole = z.infer<typeof UserRole>;

export const User = z
  .object({
    id: PositiveIncrementalId,
    username: Min2Chars,
    role: UserRole.nullable(),
    status: z.boolean()
  })
  .merge(Name)
  .merge(Email)
  .merge(Password)
  .merge(CreatedAt);

export type User = z.infer<typeof User>;
