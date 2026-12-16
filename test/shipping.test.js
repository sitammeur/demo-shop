const test = require("node:test");
const assert = require("node:assert/strict");
const { shippingFee, FLAT_SHIPPING_FEE } = require("../src/shipping");

test("small carts pay the flat fee", () => {
  assert.equal(shippingFee(19.99), FLAT_SHIPPING_FEE);
});

test("carts well above the threshold ship free", () => {
  assert.equal(shippingFee(75), 0);
});

test("negative subtotals are rejected", () => {
  assert.throws(() => shippingFee(-1));
});
