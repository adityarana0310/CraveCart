import { z } from 'zod';

export const orderStatusSchema = z.enum([
  'PLACED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
]);

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
});

export const createDishSchema = z.object({
  restaurantId: z.string().trim().min(1).max(64),
  categoryId: z.string().trim().min(1).max(64),
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(5).max(400),
  price: z.number().int().min(100).max(5000000), // paise (₹1 to ₹50,000)
  calories: z.number().int().min(1).max(5000),
  isVeg: z.boolean(),
  isAvailable: z.boolean().optional(),
  imageUrl: z.string().trim().url().max(500),
  rating: z.number().min(1).max(5).optional(),
});

export const updateDishSchema = createDishSchema.partial();

export const ALLOWED_TRANSITIONS = {
  PLACED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

