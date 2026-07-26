const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 30,
    },
    price: {
      type: Number,
      required: true,
      min: 30,
    },
    category: {
      type: String,
      required: true,
      enum: ["electronics", "books", "clothing", "food"],
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;
