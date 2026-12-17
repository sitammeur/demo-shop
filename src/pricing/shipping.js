// Shipping rates. See docs/pricing-rules.md for the business rules.
const config = require("../config");
const { assertCents } = require("../lib/money");
const { unprocessable } = require("../lib/errors");

const METHODS = Object.freeze(["standard", "express"]);

function isRemoteState(state) {
  return config.shipping.remoteStates.includes(state);
}

/**
 * @param {object} input
 * @param {number} input.merchandiseCents  merchandise total after discounts
 * @param {"standard"|"express"} input.method
 * @param {string} input.state  two-letter US state code
 */
function quoteShipping({ merchandiseCents, method = "standard", state }) {
  assertCents(merchandiseCents, "merchandiseCents");
  if (!METHODS.includes(method)) {
    throw unprocessable("shipping_method_invalid", `Unknown shipping method "${method}"`);
  }

  const { standardCents, expressCents, freeStandardMinCents, remoteSurchargeCents } = config.shipping;

  let baseCents;
  let freeShipping = false;

  if (method === "express") {
    baseCents = expressCents;
  } else if (merchandiseCents >= freeStandardMinCents) {
    baseCents = 0;
    freeShipping = true;
  } else {
    baseCents = standardCents;
  }

  const surchargeCents = isRemoteState(state) ? remoteSurchargeCents : 0;

  return {
    method,
    baseCents,
    surchargeCents,
    totalCents: baseCents + surchargeCents,
    freeShipping,
  };
}

module.exports = { quoteShipping, METHODS };
