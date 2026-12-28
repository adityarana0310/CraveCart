import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/admin.js';
import {
  ALLOWED_TRANSITIONS,
  createDishSchema,
  orderStatusSchema,
  updateDishSchema,
  updateOrderStatusSchema,
} from '../validators/adminValidators.js';

const router = Router();

// Every admin route requires a valid session AND DB-verified ADMIN role
router.use(requireAuth, requireAdmin);

// GET /api/admin/orders?status=
router.get('/orders', async (req, res, next) => {
  try {
    let statusFilter;
    if (req.query.status && req.query.status !== 'ALL') {
      const parsedStatus = orderStatusSchema.safeParse(req.query.status);
      if (!parsedStatus.success) {
        return res.status(400).json({ error: 'Invalid status filter.' });
      }
      statusFilter = parsedStatus.data;
    }

    const orders = await prisma.order.findMany({
      where: statusFilter ? { status: statusFilter } : undefined,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        subtotal: true,
        deliveryFee: true,
        tax: true,
        total: true,
        address: true,
        phone: true,
        paymentMethod: true,
        status: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, email: true },
        },
        restaurant: {
          select: { id: true, name: true },
        },
        items: {
          select: {
            id: true,
            quantity: true,
            priceAtOrder: true,
            dish: { select: { name: true } },
          },
        },
      },
    });

    return res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/orders/:id/status
router.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const parsed = updateOrderStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }

    const existing = await prisma.order.findUnique({
      where: { id: req.params.id },
      select: { id: true, status: true },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const nextStatus = parsed.data.status;
    const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(nextStatus)) {
      return res.status(400).json({
        error: `Cannot change order status from ${existing.status} to ${nextStatus}.`,
      });
    }

    const order = await prisma.order.update({
      where: { id: existing.id },
      data: { status: nextStatus },
      select: {
        id: true,
        status: true,
        total: true,
        createdAt: true,
      },
    });

    return res.json({ order });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/dishes — includes unavailable dishes
router.get('/dishes', async (_req, res, next) => {
  try {
    const dishes = await prisma.dish.findMany({
      orderBy: [{ restaurant: { name: 'asc' } }, { name: 'asc' }],
      select: {
        id: true,
        restaurantId: true,
        categoryId: true,
        name: true,
        description: true,
        price: true,
        calories: true,
        isVeg: true,
        isAvailable: true,
        imageUrl: true,
        rating: true,
        restaurant: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    return res.json({ dishes });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/dishes
router.post('/dishes', async (req, res, next) => {
  try {
    const parsed = createDishSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const dish = await prisma.dish.create({
      data: {
        ...parsed.data,
        isAvailable: parsed.data.isAvailable ?? true,
        rating: parsed.data.rating ?? 4.5,
      },
      select: {
        id: true,
        restaurantId: true,
        categoryId: true,
        name: true,
        description: true,
        price: true,
        calories: true,
        isVeg: true,
        isAvailable: true,
        imageUrl: true,
        rating: true,
        restaurant: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    return res.status(201).json({ dish });
  } catch (err) {
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Invalid restaurantId or categoryId.' });
    }
    next(err);
  }
});

// PATCH /api/admin/dishes/:id — edit or toggle availability (no hard-delete)
router.patch('/dishes/:id', async (req, res, next) => {
  try {
    const parsed = updateDishSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    if (Object.keys(parsed.data).length === 0) {
      return res.status(400).json({ error: 'No fields provided to update.' });
    }

    const dish = await prisma.dish.update({
      where: { id: req.params.id },
      data: parsed.data,
      select: {
        id: true,
        restaurantId: true,
        categoryId: true,
        name: true,
        description: true,
        price: true,
        calories: true,
        isVeg: true,
        isAvailable: true,
        imageUrl: true,
        rating: true,
        restaurant: { select: { name: true } },
        category: { select: { name: true } },
      },
    });

    return res.json({ dish });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Dish not found.' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ error: 'Invalid restaurantId or categoryId.' });
    }
    next(err);
  }
});

export default router;

