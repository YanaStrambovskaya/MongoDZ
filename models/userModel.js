const mongoose = require("mongoose");
const { refreshToken } = require("../utills/auth");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    minlength: 2,
    maxlength: 30,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    minlength: 2,
    maxlength: 30,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    minlength: 8,
    required: true,
  },
  age: {
    type: Number,
    min: 18,
    max: 120,
    required: false,
    default: null,
  },
  city: {
    type: String,
    required: false,
    default: "",
  },
  isActive: {
    type: Boolean,
    required: false,
    default: true,
  },
  role: {
    type: String,
    required: false,
    default: "user",
  },
  refreshToken: {
    type: String,
  },
});

const User = mongoose.model("User", userSchema);
module.exports = User;
