const { shippingFee } = require("./shipping");

// Round to cents so floating-point sums don't leak into totals.
function toCents(amount) {
  return Math.round(amount * 100) / 100;
}

function cartSubtotal(items) {
  return toCents(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
}

function checkoutSummary(items) {
  const subtotal = cartSubtotal(items);
  const shipping = shippingFee(subtotal);
  return {
    subtotal,
    shipping,
    total: toCents(subtotal + shipping),
    freeShipping: shipping === 0,
  };
}

module.exports = { cartSubtotal, checkoutSummary };
