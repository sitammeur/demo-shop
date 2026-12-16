const test = require("node:test");
const assert = require("node:assert/strict");
const { cartSubtotal, checkoutSummary } = require("../src/checkout");

test("subtotal adds price times quantity", () => {
  assert.equal(
    cartSubtotal([
      { price: 12.5, quantity: 2 },
      { price: 4.99, quantity: 1 },
    ]),
    29.99,
  );
});

test("summary charges shipping on a small cart", () => {
  const summary = checkoutSummary([{ price: 10, quantity: 1 }]);
  assert.equal(summary.shipping, 5.99);
  assert.equal(summary.total, 15.99);
  assert.equal(summary.freeShipping, false);
});

test("summary gives free shipping on a large cart", () => {
  const summary = checkoutSummary([{ price: 40, quantity: 2 }]);
  assert.equal(summary.shipping, 0);
  assert.equal(summary.total, 80);
  assert.equal(summary.freeShipping, true);
});
