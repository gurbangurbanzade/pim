import { z } from 'zod';

import { PositiveIncrementalId } from '@/types/core/codec';

export const UserId = z.object({
  userId: PositiveIncrementalId
});

export type UserId = z.infer<typeof UserId>;
