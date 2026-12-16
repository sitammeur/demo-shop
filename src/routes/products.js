const express = require("express");
const { listActiveProducts } = require("../catalog/catalog");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ products: listActiveProducts() });
});

module.exports = router;
