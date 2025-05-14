import { z } from 'zod';

import { PositiveIncrementalId } from '@/types/core/codec';

export const CreatedUserId = z.object({
  createdUserId: PositiveIncrementalId
});
