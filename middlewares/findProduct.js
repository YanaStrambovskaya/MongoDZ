const Product = require("../models/productModel");

async function findProduct(req, res, next) {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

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
