import { z } from 'zod';

import { ISODate } from '../codec';

export const CreatedAt = z.object({
  createdAt: ISODate.nullable()
});
