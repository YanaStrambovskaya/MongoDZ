const Order = require("../models/orderModel");
const Product = require("../models/productModel");
async function createOrder(req, res, next) {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      const err = new Error("Items are required");
      err.status = 400;
      throw err;
    }

    const itemsArray = [];
    let total = 0;

    for (const item of items) {
      const { productId, quantity } = item;

      if (!productId || !quantity) {
        const err = new Error("Product ID and quantity are required");
        err.status = 400;
        throw err;
      }

      const product = await Product.findById(productId);

      if (!product) {
        const err = new Error("Product not found");
        err.status = 404;
        throw err;
      }
      if (product.stock < quantity) {
        const err = new Error(
          `Insufficient stock. Available stock: ${product.stock}. Product: ${product.title}`
        );
        err.status = 400;
        throw err;
      }
      itemsArray.push({
        product: product._id,
        quantity,
        priceAtPurchase: product.price,
      });

      total += Number(product.price) * Number(quantity);

      product.stock -= quantity;
      await product.save();
    }

    const newOrder = await Order.create({
      user: req.user.id,
      items: itemsArray,
      total,
    });

    res.status(201).json(newOrder);
  } catch (err) {
    next(err);
  }
}

async function getOrders(req, res, next) {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let orders;

    if (userRole === "admin") {
      orders = await Order.find();
      res.status(200).json(orders);
      return;
    } else if (userRole === "customer") {
      orders = await Order.find({ user: userId })
        .populate("user")
        .populate("items.product");
    }
    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
}

async function getOrdersById(req, res, next) {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { id } = req.params;

    const orders = await Order.findById(id);

    if (!orders) {
      const err = new Error("Order not found");
      err.status = 404;
      throw err;
    }

    if (userRole !== "admin" && orders.user.toString() !== userId.toString()) {
      const err = new Error("You are not authorized to view this order");
      err.status = 403;
      throw err;
    }

    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
}

async function changeOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const order = await Order.findById(id);
    const { status } = req.body;

    if (!order) {
      const err = new Error("Order not found");
      err.status = 404;
      throw err;
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      message: `Status changed successfully to ${status}`,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, getOrders, getOrdersById, changeOrderStatus };
