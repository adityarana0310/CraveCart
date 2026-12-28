import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { createOrderSchema } from '../validators/orderValidators.js';

const router = Router();

const ORDER_SELECT = {
  id: true,
  idempotencyKey: true,
  userId: true,
  restaurantId: true,
  subtotal: true,
  deliveryFee: true,
  tax: true,
  total: true,
  address: true,
  phone: true,
  paymentMethod: true,
  status: true,
  createdAt: true,
  restaurant: {
    select: { id: true, name: true },
  },
  items: {
    select: {
      id: true,
      dishId: true,
      quantity: true,
      priceAtOrder: true,
      dish: {
        select: { name: true, isVeg: true },
      },
    },
  },
};

// POST /api/orders — server calculates all prices from DB, enforces idempotencyKey
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid order details.',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { items, address, phone, paymentMethod, idempotencyKey } = parsed.data;

    // 1. Check idempotency key BEFORE creating
    const existingOrder = await prisma.order.findUnique({
      where: { idempotencyKey },
      select: ORDER_SELECT,
    });

    if (existingOrder) {
      if (existingOrder.userId !== req.user.id) {
        return res.status(409).json({
          error: 'Order idempotency key is already in use.',
        });
      }
      return res.status(200).json({ order: existingOrder, duplicate: true });
    }

    // 2. Deduplicate quantities by dishId
    const qtyByDish = new Map();
    for (const item of items) {
      const nextQty = (qtyByDish.get(item.dishId) || 0) + item.quantity;
      if (nextQty > 50) {
        return res.status(400).json({ error: 'Maximum quantity per dish is 50.' });
      }
      qtyByDish.set(item.dishId, nextQty);
    }

    const dishIds = Array.from(qtyByDish.keys());
    const dishes = await prisma.dish.findMany({
      where: { id: { in: dishIds } },
      select: {
        id: true,
        name: true,
        restaurantId: true,
        price: true,
        isAvailable: true,
      },
    });

    if (dishes.length !== dishIds.length) {
      return res.status(400).json({ error: 'One or more dishes were not found.' });
    }

    const unavailable = dishes.find((d) => !d.isAvailable);
    if (unavailable) {
      return res.status(400).json({
        error: `${unavailable.name} is currently unavailable.`,
      });
    }

    // 3. Reject mixed restaurants
    const restaurantIds = new Set(dishes.map((d) => d.restaurantId));
    if (restaurantIds.size > 1) {
      return res.status(400).json({
        error: 'All items in an order must be from the same restaurant.',
      });
    }
    const restaurantId = dishes[0].restaurantId;

    // 4. Calculate totals strictly on the server (matching cart rules)
    let subtotal = 0;
    const orderItemsData = dishes.map((dish) => {
      const quantity = qtyByDish.get(dish.id);
      subtotal += dish.price * quantity;
      return {
        dishId: dish.id,
        quantity,
        priceAtOrder: dish.price,
      };
    });

    const deliveryFee = subtotal >= 29900 ? 0 : 4000;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax;

    // 5. Create order + items atomically
    const order = await prisma.order.create({
      data: {
        idempotencyKey,
        userId: req.user.id,
        restaurantId,
        subtotal,
        deliveryFee,
        tax,
        total,
        address,
        phone,
        paymentMethod,
        status: 'PLACED',
        items: {
          create: orderItemsData,
        },
      },
      select: ORDER_SELECT,
    });

    return res.status(201).json({ order, duplicate: false });
  } catch (err) {
    // Handle race condition on unique idempotencyKey
    if (err.code === 'P2002') {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey: req.body?.idempotencyKey },
        select: ORDER_SELECT,
      });
      if (existing && existing.userId === req.user.id) {
        return res.status(200).json({ order: existing, duplicate: true });
      }
      return res.status(409).json({
        error: 'Order idempotency key is already in use.',
      });
    }
    next(err);
  }
});

// GET /api/orders/my — logged-in user's orders, newest first
router.get('/my', requireAuth, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      select: ORDER_SELECT,
    });
    return res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id — owner or admin only
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      select: ORDER_SELECT,
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    return res.json({ order });
  } catch (err) {
    next(err);
  }
});

export default router;

