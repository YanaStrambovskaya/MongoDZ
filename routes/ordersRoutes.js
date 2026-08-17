const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/authMiddleware");
const roleMiddleware = require("../middlewares/roleMiddleware");

const {
  createOrder,
  getOrders,
  getOrdersById,
  changeOrderStatus,
} = require("../controllers/orderController");
const isValidId = require("../middlewares/isValidId");

router.post("/", authMiddleware, createOrder);
router.get("/", authMiddleware, getOrders);
router.get("/:id", authMiddleware, isValidId, getOrdersById);
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("admin"),
  isValidId,
  changeOrderStatus
);

module.exports = router;
