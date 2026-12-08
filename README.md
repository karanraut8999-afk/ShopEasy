# ShopEasy

ShopEasy is a full-stack TypeScript e-commerce application built with React, Express, Prisma, and SQLite.

## Features

- Customer registration/login, refresh-token sessions, bcrypt passwords, password reset
- Role-based customer and administrator authorization
- Catalog search, filtering, sorting, pagination, cart, wishlist, addresses
- Server-calculated totals and transactional COD checkout
- Order history, order detail, cancellation, and stock restoration
- Administrator dashboard, products, categories, and order management
- Low-stock reporting and sales totals excluding cancelled orders

## Run Locally

```powers
npm install
Copy-Item .env.example .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev:backend
npm run dev
```

Open `http://localhost:5173`.

Demo customer: `demo@veloura.com` / `veloura123`

Demo administrator: `admin@shopeasy.com` / `Admin@123`

## Verification

```powers
npm run typecheck
npm run typecheck:backend
npm test
npx prisma validate --schema=Backend/prisma/schema.prisma
npm run build
npm run db:seed
```

## API and Database Documentation

- API documentation: `docs/API.md`
- ER diagram: `docs/ERD.md`
- Postman collection: `docs/ShopEasy.postman_collection.json`
- SQL schema: `docs/schema.sql`
- Implementation status: `docs/IMPLEMENTATION_STATUS.md`
