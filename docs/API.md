# ShopEasy API

All protected endpoints require `Authorization: Bearer <accessToken>`. Refresh sessions use the `veloura_rt` httpOnly cookie.

## Authentication

| Method    | Endpoint                    | Access        | Purpose                |
| --------- | --------------------------- | ------------- | ---------------------- |
| POST      | `/api/auth/register`        | Public        | Register CUSTOMER      |
| POST      | `/api/auth/login`           | Public        | Login                  |
| POST      | `/api/auth/refresh`         | Public cookie | Rotate refresh session |
| POST      | `/api/auth/logout`          | Public        | Logout                 |
| POST      | `/api/auth/forgot-password` | Public        | Request reset          |
| POST      | `/api/auth/reset-password`  | Public        | Reset password         |
| GET/PATCH | `/api/auth/me`              | Customer      | Read/update profile    |

## Catalog, Cart and Wishlist

| Method   | Endpoint                                    | Access   |
| -------- | ------------------------------------------- | -------- |
| GET      | `/api/products`                             | Public   |
| GET      | `/api/products/:slug`                       | Public   |
| GET      | `/api/categories`                           | Public   |
| GET/PUT  | `/api/cart`, `/api/cart/items`              | Customer |
| POST     | `/api/cart/merge`, `/api/cart/promo`        | Customer |
| GET/POST | `/api/wishlist`, `/api/wishlist/:productId` | Customer |

## Orders

| Method | Endpoint                                       | Access           |
| ------ | ---------------------------------------------- | ---------------- |
| POST   | `/api/orders` or `/api/account/orders`         | Customer         |
| GET    | `/api/orders` or `/api/account/orders`         | Customer         |
| GET    | `/api/orders/:id` or `/api/account/orders/:id` | Own order/Admin  |
| POST   | `/api/orders/:id/cancel`                       | Own PLACED order |

## Administrator

| Method          | Endpoint                                    | Access |
| --------------- | ------------------------------------------- | ------ |
| POST/PUT/DELETE | `/api/categories/:id` and `/api/categories` | ADMIN  |
| POST/PUT/DELETE | `/api/products`, `/api/products/:id`        | ADMIN  |
| GET             | `/api/admin/orders`                         | ADMIN  |
| GET             | `/api/admin/orders/:id`                     | ADMIN  |
| PATCH           | `/api/admin/orders/:id/status`              | ADMIN  |
| GET             | `/api/admin/stats`                          | ADMIN  |

Status transitions: `PLACED -> SHIPPED -> DELIVERED`. `PLACED -> CANCELLED` restores stock exactly once.
