import { z } from 'zod';

export const Pagination = z.object({
  currentPage: z.number(),
  maxPage: z.number(),
  maxRowsPerPage: z.number(),
  resultRowCount: z.number(),
  rowOffset: z.number(),
  totalRowCount: z.number()
});

export type Pagination = z.infer<typeof Pagination>;
