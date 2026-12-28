import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

function getProjectFingerprint(rawUrl) {
  const parsed = new URL(rawUrl);
  // Compare host, port, pathname, and username (Supabase pooler embeds project ref in username)
  return `${parsed.username}@${parsed.hostname}:${parsed.port || '5432'}${parsed.pathname}`;
}

async function main() {
  const oldUrl = process.env.OLD_DATABASE_URL;
  const newUrl = process.env.DIRECT_URL;

  if (!oldUrl) {
    throw new Error('OLD_DATABASE_URL is missing from server/.env.');
  }
  if (!newUrl) {
    throw new Error('DIRECT_URL is missing from server/.env.');
  }

  // 1. Confirm the two URLs point to different projects (never print URLs or secrets)
  if (getProjectFingerprint(oldUrl) === getProjectFingerprint(newUrl)) {
    throw new Error(
      'ABORTED: OLD_DATABASE_URL and DIRECT_URL appear to point to the same database/project.'
    );
  }
  console.log('Verified: OLD_DATABASE_URL and DIRECT_URL point to different targets.');

  const oldDb = new PrismaClient({
    datasources: { db: { url: oldUrl } },
  });
  const newDb = new PrismaClient({
    datasources: { db: { url: newUrl } },
  });

  try {
    // 2. Check that all destination tables are empty before copying
    const [newUsers, newRestaurants, newCategories, newDishes, newOrders, newOrderItems] =
      await Promise.all([
        newDb.user.count(),
        newDb.restaurant.count(),
        newDb.category.count(),
        newDb.dish.count(),
        newDb.order.count(),
        newDb.orderItem.count(),
      ]);

    const nonEmpty = [
      ['User', newUsers],
      ['Restaurant', newRestaurants],
      ['Category', newCategories],
      ['Dish', newDishes],
      ['Order', newOrders],
      ['OrderItem', newOrderItems],
    ].filter(([, count]) => count > 0);

    if (nonEmpty.length > 0) {
      const summary = nonEmpty.map(([name, count]) => `${name}=${count}`).join(', ');
      throw new Error(
        `ABORTED: Destination database tables are not empty (${summary}). Please confirm how to proceed.`
      );
    }

    // 3. Read-only queries from the old database
    console.log('Reading data from old database (read-only)...');
    const [users, restaurants, categories, dishes, orders, orderItems] =
      await Promise.all([
        oldDb.user.findMany(),
        oldDb.restaurant.findMany(),
        oldDb.category.findMany(),
        oldDb.dish.findMany(),
        oldDb.order.findMany(),
        oldDb.orderItem.findMany(),
      ]);

    // 4. Write to the new database inside a single transaction with longer timeout
    console.log('Copying data into new database in a single transaction...');
    await newDb.$transaction(
      async (tx) => {
        if (users.length > 0) {
          await tx.user.createMany({ data: users });
        }
        if (restaurants.length > 0) {
          await tx.restaurant.createMany({ data: restaurants });
        }
        if (categories.length > 0) {
          await tx.category.createMany({ data: categories });
        }
        if (dishes.length > 0) {
          await tx.dish.createMany({ data: dishes });
        }
        if (orders.length > 0) {
          await tx.order.createMany({ data: orders });
        }
        if (orderItems.length > 0) {
          await tx.orderItem.createMany({ data: orderItems });
        }
      },
      { maxWait: 20000, timeout: 120000 }
    );

    // Note: Schema uses String @default(cuid()) IDs, so no PostgreSQL integer sequences need resetting.
    console.log('Sequences: not applicable (all tables use String cuid() IDs).');

    // 5. Compare row counts for every table
    const [afterUsers, afterRestaurants, afterCategories, afterDishes, afterOrders, afterOrderItems] =
      await Promise.all([
        newDb.user.count(),
        newDb.restaurant.count(),
        newDb.category.count(),
        newDb.dish.count(),
        newDb.order.count(),
        newDb.orderItem.count(),
      ]);

    const comparisons = [
      ['User', users.length, afterUsers],
      ['Restaurant', restaurants.length, afterRestaurants],
      ['Category', categories.length, afterCategories],
      ['Dish', dishes.length, afterDishes],
      ['Order', orders.length, afterOrders],
      ['OrderItem', orderItems.length, afterOrderItems],
    ];

    let allMatch = true;
    console.log('\nRow count comparison (old -> new):');
    for (const [table, oldCount, newCount] of comparisons) {
      const ok = oldCount === newCount;
      if (!ok) allMatch = false;
      console.log(`  ${table}: ${oldCount} -> ${newCount} ${ok ? 'MATCH' : 'MISMATCH'}`);
    }

    if (!allMatch) {
      throw new Error('Row count mismatch detected after copy.');
    }

    console.log('\nCopy complete: all row counts match.');
  } finally {
    await Promise.allSettled([oldDb.$disconnect(), newDb.$disconnect()]);
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});

