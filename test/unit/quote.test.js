const test = require("node:test");
const assert = require("node:assert/strict");
const { buildQuote } = require("../../src/pricing/quote");

const NOW = new Date("2026-12-01T12:00:00Z");

test("quote without a coupon", () => {
  const quote = buildQuote({
    items: [
      { sku: "MUG-STONE-12", quantity: 2 },
      { sku: "FILTER-PAPER-100", quantity: 1 },
    ],
    state: "CA",
    now: NOW,
  });
  assert.equal(quote.subtotalCents, 4299);
  assert.equal(quote.discount.discountCents, 0);
  assert.equal(quote.shipping.totalCents, 599);
  assert.equal(quote.tax.taxCents, 312);
  assert.equal(quote.totalCents, 4299 + 599 + 312);
});

test("coupon discount reduces taxable merchandise", () => {
  const quote = buildQuote({
    items: [{ sku: "KETTLE-GOOSE-1L", quantity: 1 }],
    couponCode: "SAVE10",
    state: "TX",
    now: NOW,
  });
  assert.equal(quote.subtotalCents, 6400);
  assert.equal(quote.discount.discountCents, 640);
  assert.equal(quote.merchandiseCents, 5760);
  assert.equal(quote.shipping.freeShipping, true);
  assert.equal(quote.tax.taxCents, 360);
  assert.equal(quote.totalCents, 5760 + 0 + 360);
});

test("an order of exactly $50.00 after a coupon ships free", () => {
  const quote = buildQuote({
    items: [{ sku: "DRIP-CERAMIC-02", quantity: 2 }],
    couponCode: "WELCOME5",
    state: "OR",
    now: NOW,
  });
  assert.equal(quote.subtotalCents, 5500);
  assert.equal(quote.merchandiseCents, 5000);
  assert.equal(quote.shipping.freeShipping, true);
  assert.equal(quote.totalCents, 5000);
});

test("the free shipping threshold is measured after coupons", () => {
  const quote = buildQuote({
    items: [{ sku: "MUG-STONE-12", quantity: 3 }],
    couponCode: "WELCOME5",
    state: "OR",
    now: NOW,
  });
  assert.ok(quote.subtotalCents >= 5000, "subtotal must reach $50 before the coupon");
  assert.ok(quote.merchandiseCents < 5000, "merchandise must be under $50 after the coupon");
  assert.equal(quote.shipping.freeShipping, false);
  assert.equal(quote.shipping.totalCents, 599);
});

test("discontinued items cannot be checked out", () => {
  assert.throws(
    () => buildQuote({ items: [{ sku: "GRINDER-HAND-01", quantity: 1 }], state: "CA", now: NOW }),
    { code: "item_unavailable" },
  );
});

test("empty carts cannot be quoted", () => {
  assert.throws(() => buildQuote({ items: [], state: "CA", now: NOW }), { code: "cart_empty" });
});
