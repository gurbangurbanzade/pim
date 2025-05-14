import { z } from 'zod';

export const IPv4 = z.string().ip({ version: 'v4' });
export type IPv4 = z.infer<typeof IPv4>;
