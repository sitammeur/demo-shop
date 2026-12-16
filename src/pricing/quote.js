// Builds the price breakdown shown at checkout:
// subtotal -> discount -> merchandise total -> shipping -> tax -> grand total.
const { findProduct } = require("../catalog/catalog");
const { sumCents } = require("../lib/money");
const { unprocessable } = require("../lib/errors");
const { applyCoupon } = require("./promotions");
const { quoteShipping } = require("./shipping");
const { calculateTax } = require("./tax");

function priceLines(items) {
  return items.map(({ sku, quantity }) => {
    const product = findProduct(sku);
    if (!product || !product.active) {
      throw unprocessable("item_unavailable", `${sku} is no longer available`);
    }
    return {
      sku,
      name: product.name,
      quantity,
      unitCents: product.priceCents,
      lineCents: product.priceCents * quantity,
    };
  });
}

function subtotalFor(items) {
  return sumCents(priceLines(items).map((line) => line.lineCents));
}

function buildQuote({ items, couponCode = null, shippingMethod = "standard", state, now = new Date() }) {
  if (!items.length) throw unprocessable("cart_empty", "Add an item before checking out");

  const lines = priceLines(items);
  const subtotalCents = sumCents(lines.map((line) => line.lineCents));

  const discount = couponCode ? applyCoupon(couponCode, subtotalCents, now) : { code: null, discountCents: 0 };
  const merchandiseCents = subtotalCents - discount.discountCents;

  const shipping = quoteShipping({ merchandiseCents, method: shippingMethod, state });
  const tax = calculateTax(merchandiseCents, state);

  return {
    currency: "USD",
    lines,
    subtotalCents,
    discount,
    merchandiseCents,
    shipping,
    tax,
    totalCents: merchandiseCents + shipping.totalCents + tax.taxCents,
  };
}

module.exports = { buildQuote, subtotalFor };
