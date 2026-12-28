import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATEGORIES = [
  { name: 'Biryani', icon: '🍚' },
  { name: 'Burgers', icon: '🍔' },
  { name: 'Pizza', icon: '🍕' },
  { name: 'Bowls', icon: '🥗' },
  { name: 'South Indian', icon: '🥞' },
  { name: 'Desserts', icon: '🍰' },
];

const RESTAURANTS = [
  {
    name: 'Spice Courtyard',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    deliveryMinutes: 28,
    isOpen: true,
  },
  {
    name: 'Green Hearth',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    deliveryMinutes: 24,
    isOpen: true,
  },
  {
    name: 'Urban Bun Co.',
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    deliveryMinutes: 22,
    isOpen: true,
  },
  {
    name: 'Crust & Ember',
    imageUrl: 'https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    deliveryMinutes: 30,
    isOpen: true,
  },
  {
    name: 'Dakshin Kitchen',
    imageUrl: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    deliveryMinutes: 25,
    isOpen: true,
  },
];

// 30 dishes (6 per restaurant) with deterministic IDs for idempotent upserts
const DISHES = [
  // Spice Courtyard (6)
  { id: 'dish-sc-1', restaurant: 'Spice Courtyard', category: 'Biryani', name: 'Hyderabadi Dum Biryani', description: 'Slow-cooked saffron basmati rice layered with aromatic spices and raita.', price: 29900, calories: 620, isVeg: false, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-sc-2', restaurant: 'Spice Courtyard', category: 'Biryani', name: 'Paneer Subz Biryani', description: 'Fragrant basmati rice tossed with spiced cottage cheese and roasted cashews.', price: 25900, calories: 540, isVeg: true, rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-sc-3', restaurant: 'Spice Courtyard', category: 'Biryani', name: 'Kolkata Egg Biryani', description: 'Mildly spiced biryani with golden potato and boiled farm eggs.', price: 22900, calories: 580, isVeg: false, rating: 4.5, imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Egg_Biryani_in_a_restaurant.jpg/960px-Egg_Biryani_in_a_restaurant.jpg' },
  { id: 'dish-sc-4', restaurant: 'Spice Courtyard', category: 'Bowls', name: 'Butter Chicken Rice Bowl', description: 'Creamy tomato-butter gravy served over jeera basmati rice.', price: 27900, calories: 650, isVeg: false, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-sc-5', restaurant: 'Spice Courtyard', category: 'Bowls', name: 'Dal Makhani Jeera Bowl', description: 'Overnight-simmered black lentils paired with fragrant cumin rice.', price: 21900, calories: 510, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-sc-6', restaurant: 'Spice Courtyard', category: 'Desserts', name: 'Warm Gulab Jamun (3 pcs)', description: 'Soft khoya dumplings steeped in cardamom rose syrup.', price: 12900, calories: 380, isVeg: true, rating: 4.9, imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Gulab_Jamun.jpg/960px-Gulab_Jamun.jpg' },

  // Green Hearth (6)
  { id: 'dish-gh-1', restaurant: 'Green Hearth', category: 'Bowls', name: 'Smoky Paneer Tikka Bowl', description: 'Char-grilled cottage cheese over herbed rice with mint chutney and slaw.', price: 24900, calories: 480, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-gh-2', restaurant: 'Green Hearth', category: 'Bowls', name: 'Mediterranean Falafel Bowl', description: 'Crispy chickpea falafel, hummus, olives, cucumber, and warm pita.', price: 23900, calories: 460, isVeg: true, rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-gh-3', restaurant: 'Green Hearth', category: 'Bowls', name: 'Teriyaki Tofu Grain Bowl', description: 'Glazed tofu, edamame, roasted broccoli, and sesame brown rice.', price: 25900, calories: 430, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-gh-4', restaurant: 'Green Hearth', category: 'Bowls', name: 'Peri-Peri Chicken Salad', description: 'Grilled spiced chicken strips over crisp greens with citrus dressing.', price: 26900, calories: 420, isVeg: false, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-gh-5', restaurant: 'Green Hearth', category: 'Biryani', name: 'Millet Veg Pulao', description: 'Wholesome foxtail millet slow-cooked with seasonal vegetables and herbs.', price: 20900, calories: 390, isVeg: true, rating: 4.5, imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-gh-6', restaurant: 'Green Hearth', category: 'Desserts', name: 'Berry Chia Parfait', description: 'Greek yogurt layered with chia pudding, granola, and mixed berries.', price: 15900, calories: 290, isVeg: true, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80' },

  // Urban Bun Co. (6)
  { id: 'dish-ub-1', restaurant: 'Urban Bun Co.', category: 'Burgers', name: 'Crispy Classic Burger', description: 'Golden herb patty, aged cheddar, pickled jalapenos, and house garlic mayo.', price: 18900, calories: 540, isVeg: true, rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ub-2', restaurant: 'Urban Bun Co.', category: 'Burgers', name: 'Double Smash Cheeseburger', description: 'Juicy seared patties stacked with melted cheddar and caramelized onions.', price: 24900, calories: 690, isVeg: false, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ub-3', restaurant: 'Urban Bun Co.', category: 'Burgers', name: 'Peri-Peri Paneer Burger', description: 'Spicy grilled paneer slab with crisp lettuce and smoky chipotle sauce.', price: 21900, calories: 560, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ub-4', restaurant: 'Urban Bun Co.', category: 'Burgers', name: 'Crunchy Chicken Deluxe', description: 'Buttermilk fried chicken fillet with slaw and honey-mustard glaze.', price: 23900, calories: 640, isVeg: false, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ub-5', restaurant: 'Urban Bun Co.', category: 'Burgers', name: 'Mushroom Swiss Melt', description: 'Sauteed garlic mushrooms and melted Swiss cheese on a toasted brioche bun.', price: 22900, calories: 520, isVeg: true, rating: 4.5, imageUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ub-6', restaurant: 'Urban Bun Co.', category: 'Desserts', name: 'Belgian Chocolate Jar', description: 'Layered dark chocolate ganache, espresso sponge, and toasted hazelnuts.', price: 17900, calories: 460, isVeg: true, rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80' },

  // Crust & Ember (6)
  { id: 'dish-ce-1', restaurant: 'Crust & Ember', category: 'Pizza', name: 'Wood-Fired Margherita', description: 'Blistered sourdough crust topped with San Marzano tomatoes and fresh basil.', price: 32900, calories: 710, isVeg: true, rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ce-2', restaurant: 'Crust & Ember', category: 'Pizza', name: 'Farmhouse Veggie Supreme', description: 'Roasted bell peppers, olives, sweet corn, mushrooms, and mozzarella.', price: 35900, calories: 740, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ce-3', restaurant: 'Crust & Ember', category: 'Pizza', name: 'Smoky Pepperoni Classic', description: 'Crisp pepperoni slices over bubbling mozzarella and spiced marinara.', price: 39900, calories: 820, isVeg: false, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ce-4', restaurant: 'Crust & Ember', category: 'Pizza', name: 'Pesto Burrata Flatbread', description: 'Basil pesto base topped with creamy burrata and cherry tomatoes.', price: 37900, calories: 690, isVeg: true, rating: 4.9, imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ce-5', restaurant: 'Crust & Ember', category: 'Pizza', name: 'BBQ Chicken Ember', description: 'Smoky barbecue chicken, red onions, cilantro, and aged cheddar.', price: 38900, calories: 790, isVeg: false, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-ce-6', restaurant: 'Crust & Ember', category: 'Desserts', name: 'Classic Tiramisu Cup', description: 'Espresso-soaked ladyfingers layered with silky mascarpone cream.', price: 19900, calories: 420, isVeg: true, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=800&q=80' },

  // Dakshin Kitchen (6)
  { id: 'dish-dk-1', restaurant: 'Dakshin Kitchen', category: 'South Indian', name: 'Masala Dosa Platter', description: 'Crisp fermented crepe filled with spiced potato masala, sambar, and chutneys.', price: 15900, calories: 410, isVeg: true, rating: 4.8, imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-dk-2', restaurant: 'Dakshin Kitchen', category: 'South Indian', name: 'Ghee Podi Idli (4 pcs)', description: 'Soft steamed idlis tossed in aromatic spiced lentil podi and pure ghee.', price: 13900, calories: 340, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-dk-3', restaurant: 'Dakshin Kitchen', category: 'South Indian', name: 'Medu Vada Combo', description: 'Golden crisp lentil fritters served with piping hot sambar and coconut chutney.', price: 12900, calories: 380, isVeg: true, rating: 4.6, imageUrl: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-dk-4', restaurant: 'Dakshin Kitchen', category: 'South Indian', name: 'Onion Rava Dosa', description: 'Lacy semolina crepe studded with onions, ginger, and green chilies.', price: 16900, calories: 390, isVeg: true, rating: 4.7, imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80' },
  { id: 'dish-dk-5', restaurant: 'Dakshin Kitchen', category: 'Biryani', name: 'Malabar Veg Kurma Rice', description: 'Coconut-spiced vegetable kurma served alongside ghee-roasted rice.', price: 22900, calories: 520, isVeg: true, rating: 4.6, imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Pure_Indian_dish_containing_Tandoori_Rooti%2C_rice%2C_vegetables_curry_and_others.jpg/960px-Pure_Indian_dish_containing_Tandoori_Rooti%2C_rice%2C_vegetables_curry_and_others.jpg' },
  { id: 'dish-dk-6', restaurant: 'Dakshin Kitchen', category: 'Desserts', name: 'Elaneer Payasam', description: 'Chilled tender coconut kheer finished with cardamom and toasted cashews.', price: 14900, calories: 310, isVeg: true, rating: 4.9, imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Kheer_%28Payasam%29.jpg/960px-Kheer_%28Payasam%29.jpg' },
];

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@cravecart.demo';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@cravecart.demo';
  const customerPassword = process.env.SEED_CUSTOMER_PASSWORD;

  if (!adminPassword || !customerPassword) {
    throw new Error(
      'Missing SEED_ADMIN_PASSWORD or SEED_CUSTOMER_PASSWORD in server/.env'
    );
  }

  // 1. Seed users (idempotent by email)
  const adminHash = await bcrypt.hash(adminPassword, 10);
  const customerHash = await bcrypt.hash(customerPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: 'CraveCart Admin', role: 'ADMIN', passwordHash: adminHash },
    create: {
      name: 'CraveCart Admin',
      email: adminEmail,
      passwordHash: adminHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: customerEmail },
    update: { name: 'Demo Customer', role: 'CUSTOMER', passwordHash: customerHash },
    create: {
      name: 'Demo Customer',
      email: customerEmail,
      passwordHash: customerHash,
      role: 'CUSTOMER',
    },
  });

  // 2. Seed categories (idempotent by name)
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { name: cat.name },
      update: { icon: cat.icon },
      create: cat,
    });
    categoryMap.set(saved.name, saved.id);
  }

  // 3. Seed restaurants (idempotent by name)
  const restaurantMap = new Map();
  for (const rest of RESTAURANTS) {
    const saved = await prisma.restaurant.upsert({
      where: { name: rest.name },
      update: {
        imageUrl: rest.imageUrl,
        rating: rest.rating,
        deliveryMinutes: rest.deliveryMinutes,
        isOpen: rest.isOpen,
      },
      create: rest,
    });
    restaurantMap.set(saved.name, saved.id);
  }

  // 4. Seed 30 dishes (idempotent by deterministic id)
  for (const dish of DISHES) {
    const restaurantId = restaurantMap.get(dish.restaurant);
    const categoryId = categoryMap.get(dish.category);
    await prisma.dish.upsert({
      where: { id: dish.id },
      update: {
        restaurantId,
        categoryId,
        name: dish.name,
        description: dish.description,
        price: dish.price,
        calories: dish.calories,
        isVeg: dish.isVeg,
        rating: dish.rating,
        imageUrl: dish.imageUrl,
        isAvailable: true,
      },
      create: {
        id: dish.id,
        restaurantId,
        categoryId,
        name: dish.name,
        description: dish.description,
        price: dish.price,
        calories: dish.calories,
        isVeg: dish.isVeg,
        rating: dish.rating,
        imageUrl: dish.imageUrl,
        isAvailable: true,
      },
    });
  }

  const [users, restaurants, categories, dishes] = await Promise.all([
    prisma.user.count(),
    prisma.restaurant.count(),
    prisma.category.count(),
    prisma.dish.count(),
  ]);

  console.log(
    `Seed complete: ${restaurants} restaurants, ${categories} categories, ${dishes} dishes, ${users} users.`
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

