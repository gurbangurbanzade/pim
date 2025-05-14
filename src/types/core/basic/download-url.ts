import { z } from 'zod';

import { Min6Chars, Url } from '../codec';

export const DownloadUrl = z.object({
  downloadUrl: Url.and(Min6Chars)
});
