// Coupon codes and how they reduce the merchandise subtotal.
const { percentOf } = require("../lib/money");
const { unprocessable } = require("../lib/errors");

const COUPONS = Object.freeze({
  SAVE10: { type: "percent", percent: 10, minSubtotalCents: 0, expiresAt: null },
  WELCOME5: { type: "fixed", amountCents: 500, minSubtotalCents: 4000, expiresAt: null },
  SUMMER25: { type: "percent", percent: 25, minSubtotalCents: 0, expiresAt: "2026-09-01T00:00:00Z" },
});

function normalizeCode(code) {
  return String(code).trim().toUpperCase();
}

function findCoupon(code) {
  return COUPONS[normalizeCode(code)] ?? null;
}

// Returns { code, discountCents } or throws a 422 the API can show to the shopper.
function applyCoupon(code, subtotalCents, now = new Date()) {
  const normalized = normalizeCode(code);
  const coupon = COUPONS[normalized];
  if (!coupon) throw unprocessable("coupon_invalid", `Coupon ${normalized} is not valid`);
  if (coupon.expiresAt && now >= new Date(coupon.expiresAt)) {
    throw unprocessable("coupon_expired", `Coupon ${normalized} has expired`);
  }
  if (subtotalCents < coupon.minSubtotalCents) {
    throw unprocessable("coupon_minimum_not_met", `Coupon ${normalized} needs a larger order`, {
      minSubtotalCents: coupon.minSubtotalCents,
    });
  }

  const raw = coupon.type === "percent" ? percentOf(subtotalCents, coupon.percent) : coupon.amountCents;
  return { code: normalized, discountCents: Math.min(raw, subtotalCents) };
}

module.exports = { applyCoupon, findCoupon, normalizeCode };
