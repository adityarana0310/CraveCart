import { z } from 'zod';

export const dishesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  veg: z
    .enum(['true', 'false', '1', '0'])
    .optional()
    .transform((val) => {
      if (val === 'true' || val === '1') return true;
      if (val === 'false' || val === '0') return false;
      return undefined;
    }),
});

export const idParamSchema = z.object({
  id: z.string().trim().min(1).max(64),
});

