const test = require("node:test");
const assert = require("node:assert/strict");
const { applyCoupon } = require("../../src/pricing/promotions");

const NOW = new Date("2026-12-01T12:00:00Z");

test("SAVE10 takes 10% off the subtotal", () => {
  assert.deepEqual(applyCoupon("save10", 7200, NOW), { code: "SAVE10", discountCents: 720 });
});

test("WELCOME5 takes $5 off orders of at least $40", () => {
  assert.deepEqual(applyCoupon("WELCOME5", 4000, NOW), { code: "WELCOME5", discountCents: 500 });
});

test("WELCOME5 is refused below its minimum", () => {
  assert.throws(() => applyCoupon("WELCOME5", 3999, NOW), { code: "coupon_minimum_not_met" });
});

test("expired coupons are refused", () => {
  assert.throws(() => applyCoupon("SUMMER25", 9000, NOW), { code: "coupon_expired" });
});

test("unknown coupons are refused", () => {
  assert.throws(() => applyCoupon("FREEMONEY", 9000, NOW), { code: "coupon_invalid" });
});
