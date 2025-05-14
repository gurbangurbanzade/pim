import { z } from 'zod';

export const NoInvalidChars = z.string().refine(s => /^[^£# “”]*$/.test(s));
export type NoInvalidChars = z.infer<typeof NoInvalidChars>;
