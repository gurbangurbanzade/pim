import { z } from 'zod';

import { PositiveIncrementalId } from '../codec';

export const Id = z.object({
  id: PositiveIncrementalId
});
