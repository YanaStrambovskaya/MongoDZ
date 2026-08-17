const User = require("../models/userModel");
const RefreshToken = require("../models/refreshtokenModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const cookieOptions = require("../config/cookieOptions");

const { register, login } = require("../services/auth.service");

async function registerUser(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await register(req.body);

    res
      .status(201)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
}

async function loginUser(req, res, next) {
  try {
    const { user, accessToken, refreshToken } = await login(req.body);
    res
      .status(200)
      .cookie("refreshToken", refreshToken, cookieOptions)
      .json({
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
}

async function getCurrentUser(req, res, next) {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function logoutUser(req, res, next) {
  try {
    // 1. Read refresh token from HttpOnly cookie
    const { refreshToken } = req.cookies;

    // 2. If refreshToken does not exist - 401
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }

    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET); // if error - the incoming request cannot be authenticated.
    } catch (err) {
      return res.status(401).json({ message: "RefreshToken is not valid" });
    }

    const userId = payload.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    const refreshTokenDoc = await RefreshToken.findOne({ user: user._id });
    if (!refreshTokenDoc) {
      return res
        .clearCookie("refreshToken", cookieOptions)
        .status(401)
        .json({ message: "RefreshToken is invalid" });
    }

    const isRefreshTokenMatch = await bcrypt.compare(
      refreshToken,
      refreshTokenDoc.token
    );
    if (!isRefreshTokenMatch) {
      return res
        .clearCookie("refreshToken", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        })
        .status(401)
        .json({ message: "RefreshToken is invalid" });
    }

    // 3. find refreshToken in the DB and delete
    await RefreshToken.deleteOne({ user: userId });

    // 5. Clear HttpOnly cookie
    // 6. Return success
    res
      .clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      })
      .status(200)
      .json({ message: "User logout successfuly" });
  } catch (err) {
    next(err);
  }
}

async function refreshToken(req, res, next) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({
        message: "Refresh token is missing",
      });
    }

    let payload;
    try {
      payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "refreshToken is invalid" });
    }

    const user = await User.findById(payload.id);

    if (!user) {
      return res.status(404).json({
        message: "User does not found",
      });
    }

    const refreshTokenDoc = await RefreshToken.findOne({ user: user._id });
    if (!refreshTokenDoc) {
      return res.status(401).json({
        message: "Invalid refresh token",
      });
    }
    const isRefreshTokenMatch = await bcrypt.compare(
      refreshToken,
      refreshTokenDoc.token
    );

    if (!isRefreshTokenMatch) {
      return res
        .clearCookie("refreshToken", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
        })
        .status(401)
        .json({
          message: "Invalid refresh token",
        });
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.ACCESS_EXP_DATE,
      }
    );

    const newRefreshToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.REFRESH_EXP_DATE }
    );
    const hashedRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    await RefreshToken.updateOne(
      { user: user._id },
      { token: hashedRefreshToken }
    );

    res
      .cookie("refreshToken", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      })
      .status(200)
      .json({
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
        },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  refreshToken,
};
