// In-memory cart store. Swap for Redis or a database in production.
const { randomUUID } = require("node:crypto");
const config = require("../config");
const { findProduct } = require("../catalog/catalog");
const { notFound, unprocessable } = require("../lib/errors");

const carts = new Map();

function snapshot(cart) {
  return {
    id: cart.id,
    items: [...cart.items.entries()].map(([sku, quantity]) => ({ sku, quantity })),
    couponCode: cart.couponCode,
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
}

function getMutable(cartId) {
  const cart = carts.get(cartId);
  if (!cart) throw notFound("cart_not_found", `Cart ${cartId} does not exist`);
  return cart;
}

function touch(cart) {
  cart.updatedAt = new Date().toISOString();
}

function createCart() {
  const now = new Date().toISOString();
  const cart = { id: randomUUID(), items: new Map(), couponCode: null, createdAt: now, updatedAt: now };
  carts.set(cart.id, cart);
  return snapshot(cart);
}

function getCart(cartId) {
  return snapshot(getMutable(cartId));
}

function setItemQuantity(cartId, sku, quantity) {
  const cart = getMutable(cartId);
  const product = findProduct(sku);
  if (!product) throw unprocessable("unknown_sku", `No product with SKU ${sku}`);
  if (!product.active) throw unprocessable("inactive_sku", `${product.name} is no longer sold`);
  if (quantity > product.maxPerOrder) {
    throw unprocessable("quantity_limit", `At most ${product.maxPerOrder} of ${product.name} per order`);
  }
  if (!cart.items.has(sku) && cart.items.size >= config.cart.maxDistinctItems) {
    throw unprocessable("cart_full", "Cart has too many different items");
  }
  cart.items.set(sku, quantity);
  touch(cart);
  return snapshot(cart);
}

function removeItem(cartId, sku) {
  const cart = getMutable(cartId);
  cart.items.delete(sku);
  touch(cart);
  return snapshot(cart);
}

function setCoupon(cartId, couponCode) {
  const cart = getMutable(cartId);
  cart.couponCode = couponCode;
  touch(cart);
  return snapshot(cart);
}

function resetStore() {
  carts.clear();
}

module.exports = { createCart, getCart, setItemQuantity, removeItem, setCoupon, resetStore };
