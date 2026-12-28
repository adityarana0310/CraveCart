import { Router } from 'express';
import prisma from '../lib/prisma.js';
import { dishesQuerySchema, idParamSchema } from '../validators/catalogValidators.js';

const router = Router();

// GET /api/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        icon: true,
        _count: {
          select: { dishes: true },
        },
      },
    });

    const formatted = categories.map((c) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      count: c._count.dishes,
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// GET /api/restaurants
router.get('/restaurants', async (_req, res, next) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      orderBy: { rating: 'desc' },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        rating: true,
        deliveryMinutes: true,
        isOpen: true,
        _count: {
          select: { dishes: true },
        },
      },
    });

    const formatted = restaurants.map((r) => ({
      id: r.id,
      name: r.name,
      imageUrl: r.imageUrl,
      rating: r.rating,
      deliveryMinutes: r.deliveryMinutes,
      isOpen: r.isOpen,
      dishCount: r._count.dishes,
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// GET /api/restaurants/:id
router.get('/restaurants/:id', async (req, res, next) => {
  try {
    const parsed = idParamSchema.safeParse(req.params);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid restaurant id.' });
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: parsed.data.id },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        rating: true,
        deliveryMinutes: true,
        isOpen: true,
        dishes: {
          where: { isAvailable: true },
          orderBy: { name: 'asc' },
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
            category: {
              select: { name: true },
            },
            restaurant: {
              select: { id: true, name: true },
            },
          },
        },
      },
    });

    if (!restaurant) {
      return res.status(404).json({ error: 'Restaurant not found.' });
    }

    const formatted = {
      ...restaurant,
      dishes: restaurant.dishes.map((d) => ({
        id: d.id,
        restaurantId: d.restaurantId,
        restaurant: d.restaurant.name,
        categoryId: d.categoryId,
        category: d.category.name,
        name: d.name,
        description: d.description,
        pricePaise: d.price,
        calories: d.calories,
        isVeg: d.isVeg,
        isAvailable: d.isAvailable,
        imageUrl: d.imageUrl,
        rating: d.rating,
      })),
    };

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

// GET /api/dishes?search=&category=&veg=
router.get('/dishes', async (req, res, next) => {
  try {
    const parsed = dishesQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Invalid query parameters.',
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const { search, category, veg } = parsed.data;

    const where = {
      isAvailable: true,
      ...(typeof veg === 'boolean' ? { isVeg: veg } : {}),
      ...(category && category.toLowerCase() !== 'all'
        ? {
            category: {
              name: { equals: category, mode: 'insensitive' },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
              { restaurant: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const dishes = await prisma.dish.findMany({
      where,
      orderBy: { rating: 'desc' },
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
        category: {
          select: { name: true },
        },
        restaurant: {
          select: { id: true, name: true },
        },
      },
    });

    const formatted = dishes.map((d) => ({
      id: d.id,
      restaurantId: d.restaurantId,
      restaurant: d.restaurant.name,
      categoryId: d.categoryId,
      category: d.category.name,
      name: d.name,
      description: d.description,
      pricePaise: d.price,
      calories: d.calories,
      isVeg: d.isVeg,
      isAvailable: d.isAvailable,
      imageUrl: d.imageUrl,
      rating: d.rating,
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
});

export default router;

