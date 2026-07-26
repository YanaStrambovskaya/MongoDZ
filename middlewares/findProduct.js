const Product = require("../models/productModel");
const { productsCache, CACHE_TIME } = require("../cache/productsCache");

async function findProduct(req, res, next) {
  try {
    const { id } = req.params;
    const now = Date.now();

    if (productsCache.products && now - productsCache.timestamp < CACHE_TIME) {
      console.log("Product returned from cache");
      req.product = productsCache.products.find(
        (product) => product._id.toString() === id
      );
      next();
      return;
    }

    const product = await Product.findById(id);
    console.log("Product returned from DB");
    if (!product) {
      return res
        .status(404)
        .json({ message: `Product with id ${id} was not found` });
    }

    req.product = product;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = findProduct;
