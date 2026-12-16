const test = require("node:test");
const assert = require("node:assert/strict");
const { quoteShipping } = require("../../src/pricing/shipping");

test("standard shipping is charged on small orders", () => {
  const quote = quoteShipping({ merchandiseCents: 3499, method: "standard", state: "CA" });
  assert.equal(quote.totalCents, 599);
  assert.equal(quote.freeShipping, false);
});

test("standard shipping is free on large orders", () => {
  const quote = quoteShipping({ merchandiseCents: 8200, method: "standard", state: "CA" });
  assert.equal(quote.totalCents, 0);
  assert.equal(quote.freeShipping, true);
});

test("express shipping is never free", () => {
  const quote = quoteShipping({ merchandiseCents: 12000, method: "express", state: "NY" });
  assert.equal(quote.totalCents, 1499);
  assert.equal(quote.freeShipping, false);
});

test("Alaska and Hawaii add the remote surcharge, even when shipping is free", () => {
  const quote = quoteShipping({ merchandiseCents: 8200, method: "standard", state: "HI" });
  assert.equal(quote.baseCents, 0);
  assert.equal(quote.surchargeCents, 1000);
  assert.equal(quote.totalCents, 1000);
});

test("unknown shipping methods are rejected", () => {
  assert.throws(() => quoteShipping({ merchandiseCents: 1000, method: "drone", state: "CA" }), {
    code: "shipping_method_invalid",
  });
});
