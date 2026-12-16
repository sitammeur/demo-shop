// Sales tax on merchandise after discounts. Shipping is not taxed.
const config = require("../config");
const { assertCents, roundCents } = require("../lib/money");

function taxRateFor(state) {
  return config.tax.rates[state] ?? 0;
}

function calculateTax(taxableCents, state) {
  assertCents(taxableCents, "taxableCents");
  const rate = taxRateFor(state);
  return { rate, taxCents: roundCents(taxableCents * rate) };
}

module.exports = { calculateTax, taxRateFor };
