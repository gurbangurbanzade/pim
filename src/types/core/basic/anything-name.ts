import { z } from 'zod';

import { LetterNumberAndSpace, Max50Chars, Min2Chars } from '../codec';

export const AnythingName = z.object({
  name: LetterNumberAndSpace.and(Min2Chars).and(Max50Chars)
});
