// Runtime configuration. Every money value is an integer number of cents.

function intFromEnv(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer, got "${raw}"`);
  }
  return value;
}

const config = Object.freeze({
  env: process.env.NODE_ENV || "development",
  port: intFromEnv("PORT", 3000),
  currency: "USD",

  shipping: Object.freeze({
    standardCents: intFromEnv("STANDARD_SHIPPING_CENTS", 599),
    expressCents: intFromEnv("EXPRESS_SHIPPING_CENTS", 1499),
    // Free standard shipping threshold. See docs/pricing-rules.md.
    freeStandardMinCents: intFromEnv("FREE_SHIPPING_MIN_CENTS", 5000),
    remoteSurchargeCents: intFromEnv("REMOTE_SURCHARGE_CENTS", 1000),
    remoteStates: Object.freeze(["AK", "HI"]),
  }),

  tax: Object.freeze({
    // Simplified state-level sales tax rates.
    rates: Object.freeze({ CA: 0.0725, NY: 0.04, TX: 0.0625, WA: 0.065 }),
  }),

  cart: Object.freeze({
    maxDistinctItems: 50,
  }),
});

module.exports = config;
