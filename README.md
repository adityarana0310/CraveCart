# CraveCart

Full-stack food ordering web application built as an academic / portfolio project with **React + Vite + Tailwind CSS v4**, **Node.js + Express**, and **Supabase (PostgreSQL) + Prisma**.

## Features

- Browse categories, search dishes, filter veg-only, and view restaurant menus
- Cart persisted in `localStorage` with single-restaurant confirmation modal
- JWT authentication in an `httpOnly`, `SameSite=Lax` cookie with bcryptjs password hashing and rate-limited login
- Server-calculated checkout (prices, free delivery over ₹299 else ₹40, 5% GST) with `idempotencyKey` protection against duplicate orders
- Customer order history (`/orders`) and live status tracking (`/orders/:id`, auto-refreshes every 10s)
- Admin dashboard (`/admin`) for order status transitions and dish management (add, edit, toggle availability)

## Local Development

1. Copy `server/.env.example` to `server/.env` and fill in your Supabase & seed credentials.
2. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
3. Run database migration & seed:
   ```bash
   npm --prefix server run prisma:migrate
   node server/prisma/seed.js
   ```
4. Start both servers in separate terminals:
   ```bash
   # Terminal 1 (Backend — http://localhost:5000)
   cd server && npm run dev

   # Terminal 2 (Frontend — http://localhost:5173)
   cd client && npm run dev
   ```

## Deployment

### Backend (Render — Root Directory: `server`)
- **Build command:** `npm install && npm run build` (runs `prisma generate`)
- **Start command:** `npm start` (`node src/index.js`, uses `process.env.PORT`)
- **Environment variables:** `NODE_ENV=production`, `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CLIENT_URL`
- Express is configured with `app.set('trust proxy', 1)` so login rate limiting works behind Render's proxy.

### Frontend (Vercel — Root Directory: `client`)
- **Build command:** `npm run build`
- **Output directory:** `dist`
- Before deploying, replace `https://YOUR-RENDER-SERVICE.onrender.com` in `client/vercel.json` with your live Render backend URL so `/api/*` proxies cleanly and cookies stay first-party.

