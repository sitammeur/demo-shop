const path = require("node:path");
const express = require("express");
const requestContext = require("./middleware/requestContext");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const productsRouter = require("./routes/products");
const cartsRouter = require("./routes/carts");

function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestContext);
  app.use(express.json({ limit: "32kb" }));

  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.use("/v1/products", productsRouter);
  app.use("/v1/carts", cartsRouter);
  app.use(express.static(path.join(__dirname, "../public")));

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
