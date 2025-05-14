import { z } from 'zod';

import { LetterAndSpace, Max50Chars, Min2Chars } from '../codec';

export const Name = z.object({
  name: LetterAndSpace.and(Min2Chars).and(Max50Chars)
});
