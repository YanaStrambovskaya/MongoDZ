const express = require("express");
const router = express.Router();
const authValidation = require("../middlewares/authValidation");

const {
  registerUser,
  loginUser,
  logoutUser,
  refreshToken,
  getCurrentUser,
} = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");

router.post("/register", authValidation, registerUser);
router.post("/login", authValidation, loginUser);
router.get("/me", authMiddleware, getCurrentUser);
router.get("/logout", logoutUser);
router.post("/refresh", refreshToken);

module.exports = router;
