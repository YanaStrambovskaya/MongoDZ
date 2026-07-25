const express = require("express");
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const isValidId = require("../middlewares/isValidId");
const findProduct = require("../middlewares/findProduct");
const auth = require("../middlewares/auth");
const router = express.Router();

router.get("/", getProducts);
router.get("/:id", isValidId, findProduct, getProductById);
router.post("/", auth, createProduct);
router.put("/:id", auth, isValidId, findProduct, updateProduct);
router.delete("/:id", auth, isValidId, findProduct, deleteProduct);

module.exports = router;
