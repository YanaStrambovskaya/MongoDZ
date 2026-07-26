const Product = require("../models/productModel");
const {
  productsCache,
  CACHE_TIME,
  cleanCache,
} = require("../cache/productsCache");

async function createProduct(req, res, next) {
  try {
    const { name, price, category, stock } = req.body;
    const newProduct = await Product.create({
      name,
      price,
      category,
      stock,
    });

    cleanCache();

    res.status(201).json(newProduct);
  } catch (err) {
    err.status = 400;
    next(err);
  }
}

async function getProducts(req, res, next) {
  try {
    const now = Date.now();

    if (productsCache.products && now - productsCache.timestamp < CACHE_TIME) {
      console.log("Products returned from cache");
      return res.status(200).json(productsCache.products);
    }
    const products = await Product.find();

    productsCache.products = products;
    productsCache.timestamp = Date.now();

    console.log("Products returned from DB");
    res.status(200).json(products);
  } catch (err) {
    next(err);
  }
}

function getProductById(req, res, next) {
  res.status(200).json(req.product);
}

async function updateProduct(req, res, next) {
  try {
    const product = req.product;
    Object.assign(product, req.body);
    await product.save();

    cleanCache();

    res.status(200).json(product);
  } catch (err) {
    err.status = 400;
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    await req.product.deleteOne();

    cleanCache();

    res
      .status(200)
      .json({ message: `Product with id ${req.params.id} was deleted` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
