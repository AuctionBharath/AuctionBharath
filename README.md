# Auction Bharat

India's premier auction aggregator — bank seized properties, residential & commercial real estate, vehicles, gold, machinery, and government e-auctions in one place.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, ShadCN UI, Axios, Zustand
- **Backend:** Node.js, Express.js, Prisma ORM, PostgreSQL, JWT, Role-based access (Admin, Seller, User)
- **Infrastructure:** Docker Compose, REST APIs, pagination, filtering, sorting

## Features

- **Auction categories:** Bank Seized Properties, Residential/Commercial, Vehicles, Insurance Total Loss, Gold, Scrap, Machinery, Government e-Auctions, NBFC, SARFAESI
- **User:** Register/Login, favorites, bidding simulation, auction reminders, notifications
- **Listings:** CRUD, location filter (State, City, Pincode), search, countdown timer, image upload, featured/paid listing placeholders
- **Admin:** Dashboard stats, user/listing management (via API)
- **SEO:** Dynamic category pages, meta fields on listings

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or use Docker)
- npm or yarn

## Quick Start (Local)

### 1. Database

Start PostgreSQL (e.g. with Docker):

```bash
docker run -d --name auction-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=auction_bharat -p 5432:5432 postgres:16-alpine
```

Or use the full stack with Docker Compose (see below).

### 2. Backend

```bash
cd Backend
cp .env.example .env
# Edit .env: set DATABASE_URL if different (e.g. postgresql://postgres:postgres@localhost:5432/auction_bharat)
npm install
npx prisma migrate deploy
npx prisma generate
npm run db:seed
npm run dev
```

API runs at **http://localhost:4000**.

### 3. Frontend

```bash
cd Frontend
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:4000 if needed
npm install
npm run dev
```

App runs at **http://localhost:3000**.

## Docker Compose

Runs PostgreSQL and the backend API (migrations run on startup):

```bash
docker compose up -d
```

- DB: `localhost:5432` (user `postgres`, password `postgres`, database `auction_bharat`)
- API: **http://localhost:4000**

Then seed and run frontend locally:

```bash
cd Backend && npx prisma db seed
cd ../Frontend && npm run dev
```

## Environment Variables

### Backend (`Backend/.env`)

| Variable         | Description                          |
|------------------|--------------------------------------|
| PORT             | Server port (default 4000)           |
| NODE_ENV         | development / production             |
| DATABASE_URL     | PostgreSQL connection string        |
| JWT_SECRET       | Secret for JWT signing              |
| JWT_EXPIRES_IN   | e.g. 7d                              |
| CORS_ORIGIN      | Frontend origin (e.g. http://localhost:3000) |
| UPLOAD_DIR       | Directory for uploads (default uploads) |
| RAZORPAY_KEY_ID  | (Optional) Razorpay                  |
| RAZORPAY_KEY_SECRET | (Optional) Razorpay               |

### Frontend (`Frontend/.env.local`)

| Variable             | Description        |
|----------------------|--------------------|
| NEXT_PUBLIC_API_URL  | Backend API URL    |

## Seed Data

After migrations:

```bash
cd Backend && npm run db:seed
```

Creates:

- **Admin:** admin@auctionbharat.com / Admin@123
- **Seller:** seller@example.com / User@123
- **User:** user@example.com / User@123
- Sample listings across categories

## API Overview

- `POST /api/auth/register` — Register
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Current user (auth)
- `GET /api/listings` — List (query: page, limit, category, state, city, search, sortBy, sortOrder, featured)
- `GET /api/listings/my` — Current user's listings (auth)
- `GET /api/listings/featured` — Featured listings
- `GET /api/listings/:slug` — Listing by slug
- `POST /api/listings` — Create (auth, multipart)
- `PATCH /api/listings/:id` — Update (auth)
- `DELETE /api/listings/:id` — Delete (auth)
- `GET /api/categories` — Categories
- `GET /api/categories/:category/listings` — Listings by category
- `GET/POST/DELETE /api/favorites` — Favorites (auth)
- `POST /api/bids/:listingId` — Place bid (auth)
- `GET /api/bids/listing/:listingId` — Bids for listing
- `GET /api/bids/my` — My bids (auth)
- `GET/POST/DELETE /api/reminders` — Reminders (auth)
- `GET /api/notifications` — Notifications (auth)
- `GET /api/admin/stats` — Admin stats (admin)
- `GET /api/admin/users` — Admin users (admin)
- `GET /api/admin/listings` — Admin listings (admin)

## Project Structure

```
├── Backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── src/
│   │   ├── index.ts
│   │   ├── config.ts
│   │   ├── lib/prisma.ts
│   │   ├── middleware/ (auth, errorHandler, upload)
│   │   ├── routes/ (auth, listings, categories, favorites, bids, reminders, notifications, admin, payments)
│   │   ├── validations/
│   │   └── utils/
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   └── package.json
├── Frontend/
│   ├── app/ (App Router pages)
│   ├── components/
│   ├── lib/ (api, utils)
│   ├── store/ (auth Zustand)
│   ├── types/
│   └── package.json
├── docker-compose.yml
└── README.md
```

## License

MIT.
