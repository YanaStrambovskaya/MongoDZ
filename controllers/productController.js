const Product = require("../models/productModel");

async function createProduct(req, res, next) {
  try {
    const { title, price, category, description, stock } = req.body;
    const newProduct = await Product.create({
      title,
      price,
      category,
      description,
      stock,
    });
    res.status(201).json(newProduct);
  } catch (err) {
    next(err);
  }
}

async function getProducts(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const { category } = req.query;

    const filter = category ? { category } : {};

    const skip = (page - 1) * limit;

    const total = await Product.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    const products = await Product.find(filter).skip(skip).limit(limit);

    res.status(200).json({
      products,
      page,
      limit,
      total,
      totalPages,
    });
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
    res.status(200).json(product);
  } catch (err) {
    err.status = 400;
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    await req.product.deleteOne();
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
