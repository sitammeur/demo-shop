const express = require("express");
const carts = require("../cart/cartStore");
const { applyCoupon } = require("../pricing/promotions");
const { buildQuote, subtotalFor } = require("../pricing/quote");
const { requireString, requireQuantity, requireState, optionalString } = require("../middleware/validate");
const logger = require("../lib/logger");

const router = express.Router();

router.post("/", (req, res) => {
  res.status(201).json(carts.createCart());
});

router.get("/:cartId", (req, res) => {
  res.json(carts.getCart(req.params.cartId));
});

// Sets the quantity of a SKU in the cart (adds it if missing).
router.put("/:cartId/items/:sku", (req, res) => {
  const quantity = requireQuantity(req.body);
  res.json(carts.setItemQuantity(req.params.cartId, req.params.sku, quantity));
});

router.delete("/:cartId/items/:sku", (req, res) => {
  res.json(carts.removeItem(req.params.cartId, req.params.sku));
});

router.put("/:cartId/coupon", (req, res) => {
  const code = requireString(req.body, "code", { maxLength: 32 });
  const cart = carts.getCart(req.params.cartId);
  // Validate against the current cart so the shopper gets feedback right away.
  const discount = applyCoupon(code, subtotalFor(cart.items));
  res.json(carts.setCoupon(cart.id, discount.code));
});

router.delete("/:cartId/coupon", (req, res) => {
  res.json(carts.setCoupon(req.params.cartId, null));
});

// Price breakdown for the checkout page.
router.post("/:cartId/quote", (req, res) => {
  const state = requireState(req.body);
  const shippingMethod = optionalString(req.body, "shippingMethod", "standard");
  const cart = carts.getCart(req.params.cartId);

  const quote = buildQuote({ items: cart.items, couponCode: cart.couponCode, shippingMethod, state });
  logger.info("quote_built", {
    requestId: req.id,
    cartId: cart.id,
    merchandiseCents: quote.merchandiseCents,
    shippingCents: quote.shipping.totalCents,
    freeShipping: quote.shipping.freeShipping,
    totalCents: quote.totalCents,
  });
  res.json({ cartId: cart.id, ...quote });
});

module.exports = router;
