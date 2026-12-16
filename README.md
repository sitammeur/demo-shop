# demo-shop

Checkout API for a small online coffee-gear store: catalog, carts, coupons and the
price breakdown (subtotal, discount, shipping, tax, total) shown at checkout.

## Stack

- Node.js 22, Express 5
- In-memory cart store (swap for Redis or a database in production)
- All money is integer cents (`src/lib/money.js`)
- Tests use Node's built-in test runner

## Run it

```
npm ci
npm start            # http://localhost:3000
npm test             # unit + API tests
```

Configuration comes from environment variables; see `.env.example`.

## API

| Method | Path | Body | What it does |
|--------|------|------|--------------|
| GET    | `/health` | | Liveness check |
| GET    | `/v1/products` | | Active products |
| POST   | `/v1/carts` | | Create a cart |
| GET    | `/v1/carts/:cartId` | | Read a cart |
| PUT    | `/v1/carts/:cartId/items/:sku` | `{ "quantity": 2 }` | Set an item's quantity |
| DELETE | `/v1/carts/:cartId/items/:sku` | | Remove an item |
| PUT    | `/v1/carts/:cartId/coupon` | `{ "code": "SAVE10" }` | Apply a coupon |
| DELETE | `/v1/carts/:cartId/coupon` | | Remove the coupon |
| POST   | `/v1/carts/:cartId/quote` | `{ "state": "CA", "shippingMethod": "standard" }` | Checkout price breakdown |

Errors return `{ "error": { "code", "message" }, "requestId" }`.

## Layout

```
src/
  app.js, server.js        Express app and entry point
  config.js                Environment-driven settings
  catalog/                 Product lookup (data/products.json)
  cart/                    Cart store
  pricing/                 promotions, shipping, tax, quote
  routes/                  HTTP handlers
  middleware/              Request ids, validation, errors
docs/pricing-rules.md      Business rules for pricing
test/unit, test/api        Tests
```
