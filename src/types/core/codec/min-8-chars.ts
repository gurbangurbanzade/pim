import { z } from 'zod';

export const Min8Chars = z.string().min(8);
export type Min8Chars = z.infer<typeof Min8Chars>;
