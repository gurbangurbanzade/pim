import { z } from 'zod';

import { ISODate } from '../codec';

export const UpdatedAt = z.object({
  UpdatedAt: ISODate.nullable()
});
