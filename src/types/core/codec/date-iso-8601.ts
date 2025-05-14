import { z } from 'zod';

export const ISODate = z.string().refine(
  data => {
    const date = new Date(data);
    return date instanceof Date && !isNaN(date.getTime()) && data.includes('T');
  },
  {
    message: 'Geçerli bir ISO 8601 formatı olmalıdır (YYYY-MM-DDTHH:mm:ss.sssZ)'
  }
);
export type ISODate = z.infer<typeof ISODate>;
