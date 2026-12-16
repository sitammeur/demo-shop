const products = require("../../data/products.json");

const bySku = new Map(products.map((product) => [product.sku, Object.freeze({ ...product })]));

function listActiveProducts() {
  return [...bySku.values()].filter((product) => product.active);
}

function findProduct(sku) {
  return bySku.get(sku) ?? null;
}

module.exports = { listActiveProducts, findProduct };
