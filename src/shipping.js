// Shipping fee for a cart, in USD.
// Orders that reach the free-shipping threshold ship free;
// everything else pays the flat fee.

const FREE_SHIPPING_THRESHOLD = 50;
const FLAT_SHIPPING_FEE = 5.99;

function shippingFee(subtotal) {
  if (typeof subtotal !== "number" || Number.isNaN(subtotal) || subtotal < 0) {
    throw new Error("subtotal must be a non-negative number");
  }

  if (subtotal > FREE_SHIPPING_THRESHOLD) {
    return 0;
  }

  return FLAT_SHIPPING_FEE;
}

module.exports = { shippingFee, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE };
