import { z } from 'zod';

import { IPv4 } from '../codec';

export const Ip = z.object({
  ip: IPv4
});
