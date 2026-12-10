# ShopEasy Implementation Status

## Baseline

- Frontend: React 19, TypeScript, Vite, Tailwind CSS, lazy routes, existing reusable UI.
- Backend: Express 5, TypeScript, Zod, Prisma 6, SQLite, in `Backend/`.
- Frontend source: React 19, TypeScript, Vite, Tailwind CSS, in `Frontend/`.
- Existing customer auth, refresh-token cookies, catalog, cart, wishlist, addresses, checkout foundation, and order history are present.
- Baseline verification: frontend typecheck passed, backend typecheck passed, 15 tests passed.
- Current assignment gaps: roles/admin authorization, bcrypt, admin APIs/UI, COD, `PLACED` status, cancellation/stock restoration, address editing, ShopEasy branding, low-stock reporting, and submission deliverables.

## Completed

- Initial project audit.
- Baseline verification recorded.
- CUSTOMER/ADMIN roles, bcrypt password support with legacy scrypt rehashing, and admin-only middleware.
- Administrator seed account.
- Category CRUD and public category listing.
- Administrator product deactivation and product management APIs.
- Administrator order listing/detail/status updates/statistics.
- COD checkout with PLACED initial status.
- Customer cancellation and transactional stock restoration.
- Protected administrator frontend routes for dashboard, products, categories, and orders.
- Address editing and ShopEasy visible branding.
- README, ERD, API, Postman, and SQL deliverables.
- Complete admin product create, edit, stock, price, category, status, and deactivate UI.
- Day 4 backend and database review: traced route mounts, authorization, validation, checkout, order cancellation, and admin status changes against the scope.
- Made customer and administrator order cancellation race-safe: a conditional status update now claims cancellation once, and the stock restoration runs in the same transaction.
- Day 5 setup and security review: production JWT secrets are now mandatory, OAuth buttons no longer sign in as a seeded user, and administrator seed credentials must be supplied through environment variables; default demo-account creation was removed from the seed script.
- Updated README setup steps for two terminals, removed demo passwords from the README and Postman collection, and documented safe local administrator configuration.
- Added focused environment and OAuth regression tests, raised registration/reset minimum passwords to eight characters, and added API checks for unauthenticated, invalid-token, weak-password, and cross-user order access.
- Applied scoped npm overrides for patched Prisma CLI transitive dependencies without changing Prisma's major version.

## Remaining

- Automated browser/mobile viewport verification and performance timing.
- Payment/OAuth integrations are out of scope and remain intentionally not implemented.
- OAuth remains unavailable until provider credentials and a real callback flow are configured; the UI now fails safely rather than authenticating as a demo user.
- Production migration deployment still needs a database-specific review before use.
- The inspected `Backend/prisma/dev.db` has no `_prisma_migrations` table; the repository contains baseline and product-image migration files. Confirm the runtime database URL and migration parity before applying migrations in another environment.
- Monetary columns are declared as Prisma `Float` and SQLite `REAL`. The 20 inspected product prices and 38 variant prices are integer-valued paise, and application input/cart helpers enforce integer paise; schema-level integer enforcement remains a follow-up consideration.

## Tests Executed

- `npm run typecheck`: passed.
- `npm run typecheck:backend`: passed.
- `npm test`: 15 tests passed.
- `npm test`: after ShopEasy implementation, 16 tests passed.
- Day 4 `npm test`: 28 tests passed across 9 files, including concurrent customer/admin cancellation.
- Day 4 `npm run typecheck:backend`: passed.
- Day 4 `npm run build`: passed.
- Day 4 `npx prisma validate --schema=Backend/prisma/schema.prisma`: passed.
- Day 4 database inspection: 20 products, 38 variants, and no fractional paise values in the inspected local database.
- Day 5 `npm install --ignore-scripts`: updated the lockfile and resolved Prisma CLI transitive dependencies; npm reported zero vulnerabilities.
- Day 5 `npm run db:generate`: passed with Prisma Client 6.19.3.
- Day 5 `npm run db:seed`: passed after configuring a local administrator in the ignored `.env`; a local sign-in smoke returned HTTP 200 with role `ADMIN` and did not print the token or password.
- Day 5 `npm run typecheck`: passed.
- Day 5 `npm run typecheck:backend`: passed.
- Day 5 `npm test`: 33 tests passed across 11 files.
- Day 5 `npm run build`: passed.
- Day 5 `npx prisma validate --schema=Backend/prisma/schema.prisma`: passed.
- Day 5 `npm audit --audit-level=moderate`: passed with zero vulnerabilities.
- Day 5 environment check: `.env` is ignored and not tracked by Git; configured values were not printed or committed.

## Known Issues

- Prisma uses SQLite. The inspected local database was not created through the checked-in migration history; the active runtime database target should be confirmed before deployment.
- Earlier public commits contain development-only demo credential code; the current branch removes those built-in credentials, but public Git history was not rewritten.
- Automated browser/mobile viewport verification has not been executed.
- Prisma `Float`/SQLite `REAL` declarations do not enforce whole-paise values at the database layer, even though current stored prices and application inputs are integer paise.

## Exact Next Action
Core setup, Day 4 backend/database review, and Day 5 validation/security checks are complete. Before real deployment, configure unique production secrets and admin credentials, review the active database migration path, and complete a browser/mobile acceptance pass with screenshots.
