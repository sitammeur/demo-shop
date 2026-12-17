const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../../src/app");

let server;
let baseUrl;

test.before(async () => {
  server = createApp().listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(() => new Promise((resolve) => server.close(resolve)));

async function call(method, path, body) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { "content-type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}

test("health check responds with a request id", async () => {
  const res = await call("GET", "/health");
  assert.equal(res.status, 200);
  assert.ok(res.headers.get("x-request-id"));
});

test("full checkout: add items, apply coupon, get quote", async () => {
  const { body: cart } = await call("POST", "/v1/carts");

  await call("PUT", `/v1/carts/${cart.id}/items/SCALE-DIGI-01`, { quantity: 1 });
  await call("PUT", `/v1/carts/${cart.id}/items/BEANS-HOUSE-340`, { quantity: 3 });

  const coupon = await call("PUT", `/v1/carts/${cart.id}/coupon`, { code: "save10" });
  assert.equal(coupon.status, 200);
  assert.equal(coupon.body.couponCode, "SAVE10");

  const quote = await call("POST", `/v1/carts/${cart.id}/quote`, { state: "wa" });
  assert.equal(quote.status, 200);
  assert.equal(quote.body.subtotalCents, 8949);
  assert.equal(quote.body.discount.discountCents, 895);
  assert.equal(quote.body.merchandiseCents, 8054);
  assert.equal(quote.body.shipping.freeShipping, true);
  assert.equal(quote.body.tax.taxCents, 524);
  assert.equal(quote.body.totalCents, 8578);
});

test("small cart pays standard shipping", async () => {
  const { body: cart } = await call("POST", "/v1/carts");
  await call("PUT", `/v1/carts/${cart.id}/items/MUG-STONE-12`, { quantity: 1 });

  const quote = await call("POST", `/v1/carts/${cart.id}/quote`, { state: "OR" });
  assert.equal(quote.body.shipping.totalCents, 599);
  assert.equal(quote.body.totalCents, 2399);
});

test("quantity above the per-order limit is rejected", async () => {
  const { body: cart } = await call("POST", "/v1/carts");
  const res = await call("PUT", `/v1/carts/${cart.id}/items/KETTLE-GOOSE-1L`, { quantity: 3 });
  assert.equal(res.status, 422);
  assert.equal(res.body.error.code, "quantity_limit");
});

test("invalid state is a 400 with a field name", async () => {
  const { body: cart } = await call("POST", "/v1/carts");
  await call("PUT", `/v1/carts/${cart.id}/items/MUG-STONE-12`, { quantity: 1 });
  const res = await call("POST", `/v1/carts/${cart.id}/quote`, { state: "ZZ" });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.details.field, "state");
});

test("unknown cart is a 404", async () => {
  const res = await call("GET", "/v1/carts/does-not-exist");
  assert.equal(res.status, 404);
  assert.equal(res.body.error.code, "cart_not_found");
});

test("serves the checkout page", async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /text\/html/);
});
