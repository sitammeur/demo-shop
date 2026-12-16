const test = require("node:test");
const assert = require("node:assert/strict");
const { sumCents, percentOf, formatCents, assertCents } = require("../../src/lib/money");

test("sumCents adds integer cents", () => {
  assert.equal(sumCents([1800, 2750, 699]), 5249);
});

test("assertCents rejects fractional amounts", () => {
  assert.throws(() => assertCents(12.5), TypeError);
});

test("percentOf rounds half away from zero", () => {
  assert.equal(percentOf(1999, 10), 200);
  assert.equal(percentOf(1995, 10), 200);
  assert.equal(percentOf(1994, 10), 199);
});

test("formatCents renders USD", () => {
  assert.equal(formatCents(5000), "$50.00");
});
