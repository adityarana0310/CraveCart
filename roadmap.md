# Food Ordering Website: Project Roadmap (Supabase Edition)

Design inspiration: "Food Delivery Website" by Delisas on Dribbble
https://dribbble.com/shots/27060919-Food-Delivery-Website

Use your own brand name, logo and free-to-use images. Do not copy DeliDrop's assets.

> This is an **academic / portfolio project** (not a commercial website). Payments are mock (Cash / UPI), hosting uses free tiers, and the focus is on clean architecture, core security practices, and an easy live demo for viva/evaluation.

---

## 1. Goal and scope

**Customers can:** browse dishes, search and filter, add to cart, check out (mock payment), and track orders.
**Admins can:** manage dishes and update order status.

**Core (must have):** auth, menu, cart, checkout, order history, status tracking, admin page.
**Out of scope / optional later:** real payment gateway, user reviews, coupons, WebSockets/real-time updates.

## 2. Tech stack

| Layer | Choice |
|---|---|
| Frontend | React with Vite, React Router, Tailwind CSS |
| State | React Context for cart and user |
| Backend | Node.js, Express |
| Database | **Supabase (PostgreSQL)** with Prisma |
| Auth | JWT in an httpOnly cookie, bcrypt |
| Validation | Zod |
| Testing | Vitest, Supertest, manual checks |

Using Supabase PostgreSQL from the start means local development and deployment share the exact same database setup.

## 3. Design system

Colors are estimated from the reference screenshot.

| Token | Value | Use |
|---|---|---|
| primary | `#0F4C3A` | Hero, headings, add buttons |
| accent | `#F5C220` | Highlighted words, main call to action |
| background | `#F3F3F1` | Page |
| surface | `#FFFFFF` | Cards |
| text | `#111111` | Body |

- Font: Plus Jakarta Sans or Poppins
- Cards: 16px corners, very soft shadow
- Buttons: fully rounded
- Screen widths to check: 375px, 768px, 1440px

**Components:** Navbar, Button, CategoryCard, DishCard, ReviewCard, CartDrawer, StatusStepper, Toast, Skeleton, Footer.

## 4. Pages

| Route | Contents | Access |
|---|---|---|
| `/` | Hero, categories, popular dishes, reviews (sample), banner, footer | Public |
| `/menu` | Search, category chips, veg filter, dish grid | Public |
| `/restaurants/:id` | Restaurant details and its dishes | Public |
| `/cart` | Items, quantities, bill | Public |
| `/login`, `/register` | Forms with validation | Public |
| `/checkout` | Address, mock payment choice (Cash / UPI), place order | Customer |
| `/orders` | Order history | Customer |
| `/orders/:id` | Status stepper and receipt | Order owner |
| `/admin` | Orders table, dish management | Admin |

## 5. Folder structure

```
PBEL major project/
├── client/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── api/
│       └── assets/
├── server/
│   ├── prisma/          # schema.prisma, seed.js
│   └── src/
│       ├── routes/
│       ├── controllers/
│       ├── middleware/  # auth, admin, errors
│       └── validators/
├── roadmap.md
└── README.md
```

## 6. Database (Supabase PostgreSQL + Prisma)

| Table | Fields |
|---|---|
| User | id, name, email (unique), passwordHash, role, createdAt |
| Restaurant | id, name, imageUrl, rating, deliveryMinutes, isOpen |
| Category | id, name, icon |
| Dish | id, restaurantId, categoryId, name, description, price, calories, isVeg, isAvailable, imageUrl, rating |
| Order | id, userId, restaurantId, subtotal, deliveryFee, tax, total, address, phone, paymentMethod, status, createdAt |
| OrderItem | id, orderId, dishId, quantity, priceAtOrder |

- Store money as whole paise (₹149.50 is `14950`) to avoid rounding errors.
- Status: `PLACED`, `PREPARING`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.
- The cart stays in the browser (`localStorage`) until the order is placed.
- **Supabase + Prisma config:**
  - `DATABASE_URL` — Supabase **Transaction Pooler** URL (port `6543`, with `?pgbouncer=true`) for app queries.
  - `DIRECT_URL` — Supabase **Direct Connection** URL (port `5432`) for `prisma migrate`.

## 7. API

| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Signed in |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/categories` | Public |
| GET | `/api/restaurants` and `/api/restaurants/:id` | Public |
| GET | `/api/dishes?search=&category=&veg=` | Public |
| POST | `/api/orders` | Customer |
| GET | `/api/orders/my` | Customer |
| GET | `/api/orders/:id` | Owner or admin |
| GET | `/api/admin/orders` | Admin |
| PATCH | `/api/admin/orders/:id/status` | Admin |
| POST, PATCH | `/api/admin/dishes`, `/api/admin/dishes/:id` | Admin |

## 8. Build phases

### Phase 1: Setup
- [ ] Initialize Git repository with `client` and `server`
- [ ] Set up Vite + React + Tailwind in `client`
- [ ] Set up Express + Prisma (configured for Supabase `DATABASE_URL` & `DIRECT_URL`) in `server`
- [ ] Add `.env` to `.gitignore` and write `.env.example`
- [ ] Proxy `/api` from Vite to Express and add `/api/health` test route

**Done when:** both servers run and the frontend can call `/api/health`.

### Phase 2: Design and home page
- [ ] Add colors and font to the Tailwind theme
- [ ] Build the reusable components
- [ ] Build the home page with sample data and own brand name

**Done when:** it looks right at 375px, 768px, and 1440px.

### Phase 3: Database (Supabase)
- [ ] Create Supabase project and paste `DATABASE_URL` / `DIRECT_URL` into `server/.env`
- [ ] Write the Prisma schema and run migration
- [ ] Seed 5 restaurants, 6 categories, 30 dishes, 1 demo admin, 1 demo customer

**Done when:** seeded data is visible in Supabase Table Editor or Prisma Studio.

### Phase 4: Menu and cart
- [ ] Catalog API (`/api/categories`, `/api/restaurants`, `/api/dishes`)
- [ ] Connect home, menu, and restaurant pages
- [ ] Search, category, and veg filters
- [ ] Cart saved in `localStorage`
- [ ] Confirm before mixing restaurants in one cart

**Done when:** the cart survives a refresh and totals are correct.

### Phase 5: Login and checkout
- [ ] Register, login, logout (httpOnly JWT cookie)
- [ ] Protected routes
- [ ] Checkout form and mock payment (Cash or UPI)
- [ ] Server calculates every price and total from Supabase

**Done when:** an order is saved, and tampering with prices in the browser has no effect.

### Phase 6: Tracking and admin
- [ ] Order history and status stepper
- [ ] Admin orders table and dish management
- [ ] Poll order status every 10 seconds

**Done when:** an admin status change appears on the customer's screen.

### Phase 7: Polish and test
- [ ] Loading, empty, and error states
- [ ] Toast notifications
- [ ] Image lazy loading and alt text
- [ ] Keyboard navigation and readable contrast
- [ ] Document demo credentials and setup steps in `README.md`

### Phase 8: Deploy (free tier)
- [ ] Database already on **Supabase** (note: free projects pause after inactivity—wake it before your demo!)
- [ ] Deploy `server` on Render (free tier)
- [ ] Deploy `client` on Vercel (free tier)
- [ ] Configure Vercel rewrite for `/api/*` → Render server so httpOnly cookies work cleanly
- [ ] Set environment variables, run migrations, and seed

**Done when:** the full demo flow works on the live link from a phone.

## 9. Security checklist (project essentials)
- [ ] Passwords hashed with bcrypt
- [ ] Request bodies validated with Zod
- [ ] Role and order ownership checked on the server
- [ ] Basic rate limit on login
- [ ] `httpOnly` + `SameSite` cookies (`Secure` in production)
- [ ] No `.env` or Supabase keys committed to Git

## 10. Test checklist
- [ ] Register and log in, including a wrong password
- [ ] Search with no results
- [ ] Add, remove, and change quantity in cart
- [ ] Try to order with an empty cart or missing address
- [ ] Double-click "Place Order" creates only one order
- [ ] One customer cannot open another's order
- [ ] A customer cannot open `/admin` or `/api/admin/*`

## 11. Demo and viva preparation
- **Demo flow:** browse → add to cart → mock checkout as customer → update status as admin → show updated status on customer screen.
- **Note for live demo:** open your Supabase project and Render URL a few minutes early so free-tier services are awake.
- **Be ready to explain:** table relationships, why `priceAtOrder` exists, password hashing (bcrypt), JWT in httpOnly cookie, Supabase pooled vs direct connection strings, and why totals are calculated on the server.

