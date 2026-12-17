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
npm start            # checkout page and API at http://localhost:3000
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
public/                    Checkout page
tools/cards/               HTML status cards for chat (see below)
test/unit, test/api        Tests
```

## Status cards

Each command writes one self-contained HTML file to `.cards/` and prints its path. Everything on a
card is read live from GitHub, the test run or the running shop. Needs a signed-in `gh`.

```
node tools/cards issue 12     # the issue as reported
node tools/cards qa 12 --exactly-50 free --coupon after
                              # run on the fix branch: tests, main vs branch, screenshots
node tools/cards pr 13        # the PR: open with CI and diff, or merged with proof
```

For `qa`, pass the rule that was decided: `--exactly-50 free|paid`, and whether the $50 is
measured `--coupon after|before` the discount. It exits with 1 if any check fails.
