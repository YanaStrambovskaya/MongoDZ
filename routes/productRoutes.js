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
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");
const router = express.Router();

router.get("/", getProducts);
router.get("/:id", isValidId, findProduct, getProductById);
router.post("/", authMiddleware, roleMiddleware("admin"), createProduct);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  isValidId,
  findProduct,
  updateProduct
);
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin"),
  isValidId,
  findProduct,
  deleteProduct
);

module.exports = router;
