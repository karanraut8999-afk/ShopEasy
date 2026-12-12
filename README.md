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
- OAuth provider buttons fail safely until a real provider integration is configured

## Architecture diagram 

- [![Architecture diagram of karanraut8999-afk/shopeasy]
(https://gitdiagram.com/karanraut8999-afk/shopeasy/diagram.png)](https://gitdiagram.com/karanraut8999-afk/shopeasy?utm_source=readme&utm_medium=picture)

## Run Locally

```powershell
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run db:generate
npm run db:push
# Set ADMIN_EMAIL and a unique ADMIN_PASSWORD (at least 16 characters) in .env before seeding.
npm run db:seed
```

Run the backend and frontend in separate terminals from the project root:

```powershell
npm run dev:backend
```

```powershell
npm run dev
```

Open `http://localhost:5173`. Local development may use the development-only JWT defaults. Production requires separate `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values of at least 32 characters; never deploy the example or development secrets. The seed does not create a public demo customer or use a built-in administrator password.

## Verification

```powershell
npm run typecheck
npm run typecheck:backend
npm test
npx prisma validate --schema=Backend/prisma/schema.prisma
npm audit --audit-level=moderate
npm run build
npm run db:seed
```

## API and Database Documentation

- API documentation: `docs/API.md`
- ER diagram: `docs/ERD.md`
- Postman collection: `docs/ShopEasy.postman_collection.json`
- SQL schema: `docs/schema.sql`
- Implementation status: `docs/IMPLEMENTATION_STATUS.md`
