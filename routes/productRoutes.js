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
const router = express.Router();

router.get("/", getProducts);
router.get("/:id", isValidId, findProduct, getProductById);
router.post("/", createProduct);
router.put("/:id", isValidId, findProduct, updateProduct);
router.delete("/:id", isValidId, findProduct, deleteProduct);

module.exports = router;
