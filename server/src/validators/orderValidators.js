import { z } from 'zod';

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        dishId: z.string().trim().min(1).max(64),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Cart cannot be empty.')
    .max(50),
  address: z.string().trim().min(5, 'Enter a full delivery address.').max(300),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{10,15}$/, 'Enter a valid phone number.'),
  paymentMethod: z.enum(['CASH', 'UPI']),
  idempotencyKey: z.string().trim().min(8).max(128),
});

