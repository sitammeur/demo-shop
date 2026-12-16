// Money helpers. All amounts are integer cents to avoid floating-point drift.

function assertCents(value, label = "amount") {
  if (!Number.isInteger(value)) {
    throw new TypeError(`${label} must be an integer number of cents, got ${value}`);
  }
  return value;
}

function sumCents(values) {
  return values.reduce((total, value) => total + assertCents(value), 0);
}

// Rounds half away from zero, the usual rule for currency.
function roundCents(value) {
  return Math.sign(value) * Math.round(Math.abs(value));
}

function percentOf(cents, percent) {
  assertCents(cents);
  return roundCents((cents * percent) / 100);
}

function formatCents(cents, currency = "USD") {
  assertCents(cents);
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

module.exports = { assertCents, sumCents, roundCents, percentOf, formatCents };
