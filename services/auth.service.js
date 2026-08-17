const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const RefreshToken = require("../models/refreshtokenModel");

async function register(body) {
  const { email, password, name } = body;

  // 1. Check if user already exist
  const user = await User.findOne({ email: email });

  if (user) {
    const err = new Error(`User with email ${email} already exists`);
    err.status = 409;
    throw err;
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds (a good default)

  const userId = new mongoose.Types.ObjectId();

  const newUser = await User.create({
    _id: userId,
    email,
    name,
    password: hashedPassword,
  });

  const role = newUser.role;

  const { accessToken, refreshToken } = await generateTokens(newUser);

  return {
    user: {
      id: newUser._id,
      email: newUser.email,
      role,
    },
    accessToken,
    refreshToken: refreshToken,
  };
}

async function login(body) {
  const { email, password } = body;

  // 1. Find user by email
  const existedUser = await User.findOne({ email });

  // 2. Check if user exist
  if (!existedUser) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  // 3. Compare passwords
  const isMatch = await bcrypt.compare(password, existedUser.password);

  if (!isMatch) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  const { accessToken, refreshToken } = await generateTokens(existedUser);

  return {
    user: {
      id: existedUser._id,
      email: existedUser.email,
      role: existedUser.role,
    },
    accessToken,
    refreshToken,
  };
}

async function generateTokens(user) {
  const payload = {
    id: user._id,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.ACCESS_EXP_DATE,
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_EXP_DATE,
  });

  const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

  await RefreshToken.create({
    user: user._id,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    token: hashedRefreshToken,
  });

  return {
    accessToken,
    refreshToken,
  };
}

module.exports = { register, login };
