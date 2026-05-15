# StayHub

StayHub is a Booking.com style marketplace with a Next.js frontend and an Express plus Prisma backend. Guests can search stays, create bookings, pay with Stripe test mode, and leave reviews. Hosts can create listings, upload images to Cloudinary, manage availability, and view bookings from their dashboard.

## Stack

- Frontend: Next.js 14, TypeScript, Tailwind CSS
- Backend: Express, TypeScript, Prisma
- Database: PostgreSQL
- Auth: JWT
- Payments: Stripe Elements with PaymentIntents
- Media: Cloudinary

## Project layout

- `frontend/`: customer and host UI
- `backend/`: API, auth, bookings, reviews, uploads, payments
- `backend/prisma/`: schema, migrations, and seed data

## Local setup

### Windows prerequisites

If you are using Docker Desktop on Windows, complete these prerequisites once before starting the local stack:

1. Open an elevated PowerShell window and install WSL.

   ```powershell
   wsl --install
   ```

2. Install Docker Desktop and launch it once so the `desktop-linux` context and Docker engine are initialized.

3. Close and reopen your terminal after Docker Desktop finishes installing so the Docker CLI and credential helper are available on `PATH`.

1. Install dependencies.

   ```bash
   cd backend
   npm install
   cd ../frontend
   npm install
   ```

2. Create environment files.

   Copy `backend/.env.example` to `backend/.env`.

   Copy `frontend/.env.example` to `frontend/.env.local`.

3. Set up PostgreSQL.

   Create a local database named `stayhub` or update `DATABASE_URL` to match your Postgres instance.

4. Apply the checked-in Prisma migration from `backend/`.

   ```bash
   npx prisma migrate deploy
   ```

5. Seed demo data from `backend/`.

   ```bash
   npm run seed
   ```

6. Start the backend from `backend/`.

   ```bash
   npm run dev
   ```

   The API runs on `http://localhost:5000` and exposes a health check at `http://localhost:5000/api/health`.

7. Start the frontend from `frontend/`.

   ```bash
   npm run dev
   ```

   The app runs on `http://localhost:3000`.

## Required environment variables

### Backend

- `DATABASE_URL`: PostgreSQL connection string for Prisma
- `JWT_SECRET`: token signing secret for login and auth middleware
- `FRONTEND_URL`: allowed CORS origin, usually `http://localhost:3000` in development
- `PORT`: backend port, default `5000`
- `STRIPE_SECRET_KEY`: Stripe test secret key
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API key
- `CLOUDINARY_API_SECRET`: Cloudinary API secret

### Frontend

- `BACKEND_PROXY_URL`: optional server-side proxy target for Next.js rewrites, for example `http://localhost:5000` locally or `backend:5000` in Docker
- `NEXT_PUBLIC_API_URL`: optional public backend API base URL, for example `https://api.example.com/api`, when the frontend cannot proxy requests through the Next.js server
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`: Stripe test publishable key

## Demo accounts

After seeding, you can sign in with:

- Host: `sarah@example.com` / `password123`
- Guest: `james@example.com` / `password123`
- Host: `elena@example.com` / `password123`

## What is implemented

- Listing search with price, location, category, guest count, and date filtering
- Guest booking flow with booking history and review submission
- Host dashboard with listing creation and deletion
- Cloudinary-backed image upload from the create-listing screen
- Stripe Elements checkout in test mode for pending bookings

## Deployment guide

### Docker compose

For a full local stack with PostgreSQL, Dockerfiles and a compose file are included.

1. Copy `./.env.compose.example` to `./.env` and fill in your Stripe and Cloudinary values.

2. Start the stack from the repo root.

   ```bash
   docker compose up --build -d
   ```

3. Seed demo data once.

   ```bash
   docker compose run --rm seed
   ```

The frontend runs at `http://localhost:3000`, the backend health check is `http://localhost:5000/api/health`, and PostgreSQL is exposed on `localhost:5432`.

### Render blueprint

A `render.yaml` file is included at the repo root for one-repo deployment on Render.

It provisions:

- a PostgreSQL database
- a backend web service with automatic `prisma migrate deploy`
- a frontend web service that proxies `/api/*` to the backend over Render's private network

During initial creation, Render will prompt for the `sync: false` secrets such as Stripe and Cloudinary credentials.

### Backend deployment

Deploy the `backend/` app to a Node host such as Render, Railway, Fly.io, or Azure App Service.

Use these commands:

- Install: `npm install`
- Build: `npm run build`
- Start: `npm run start`

Set all backend environment variables from `backend/.env.example`.

For production database rollout, run:

```bash
npx prisma migrate deploy
```

Set `FRONTEND_URL` to the deployed frontend domain.

### Frontend deployment

Deploy the `frontend/` app to Vercel or another Next.js host.

Use these commands:

- Install: `npm install`
- Build: `npm run build`
- Start: `npm run start`

Set:

- `BACKEND_PROXY_URL` to your private or internal backend host if your frontend host supports server-side rewrites
- `NEXT_PUBLIC_API_URL` to your deployed backend API URL, for example `https://api.example.com/api`, when you are not using `BACKEND_PROXY_URL`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` to your Stripe publishable key

## Operational notes

- Stripe is currently wired for test mode and validates payment intents before confirming bookings in the database.
- Cloudinary uploads are handled through the backend API, so Cloudinary credentials are only needed on the backend.
- The seed script is for local development and demo environments. Do not run it against production data.
- The frontend defaults to same-origin `/api` calls and can proxy to the backend with `BACKEND_PROXY_URL`, which simplifies deployments where the frontend and backend are on different internal hosts.

## Recommended next hardening step

For real money in production, add a Stripe webhook to confirm bookings server-side from Stripe events instead of relying only on the client to call the confirm endpoint.