const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateTax } = require("../../src/pricing/tax");

test("California tax is 7.25% of merchandise", () => {
  assert.deepEqual(calculateTax(10000, "CA"), { rate: 0.0725, taxCents: 725 });
});

test("states without a configured rate pay no tax", () => {
  assert.deepEqual(calculateTax(10000, "OR"), { rate: 0, taxCents: 0 });
});
