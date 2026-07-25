const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

async function registerUser(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // 1. Validate request body. middleware
    if (!name || !email || !password) {
      return res.status(400).json({ message: `Required fields are missing` });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: `email is invalid` });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: `Password is too short` });
    }

    // 2. Check if user already exist
    const existingUser = await User.findOne({ email: email });

    if (existingUser) {
      return res
        .status(409)
        .json({ message: `User with email ${email} already exist` });
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds (a good default)

    const userId = new mongoose.Types.ObjectId();

    const refreshToken = jwt.sign(
      {
        id: userId,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "30d",
      }
    );

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    const accessToken = jwt.sign(
      {
        id: userId,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );

    const newUser = await User.create({
      _id: userId,
      name,
      email,
      password: hashedPassword,
      refreshToken: hashedRefreshToken,
    });

    res
      .status(201)
      .cookie("refreshToken", refreshToken, {
        // Set-Cookie header. The browser receives this header and stores the cookie
        httpOnly: true, // Do not allow JavaScript to access this cookie.
        secure: process.env.NODE_ENV === "production", // This controls when the browser is allowed to send the cookie. If true the cookie is sent only over HTTPS.
        sameSite: "strict", // This helps protect against CSRF (Cross-Site Request Forgery) attacks. sameSite tells the browser when it is allowed to include cookies on cross-site requests. The cookie is only sent when navigating within the same site.
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      })
      .json({
        user: {
          id: newUser._id,
          email: newUser.email,
          name: newUser.name,
        },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
}

async function loginUser(req, res, next) {
  try {
    const { email, password } = req.body;

    // 1. Validation
    if (!email || !password) {
      return res.status(400).json({ message: `Required fields are missing` });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Password or email is invalid" });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: "password is too short" });
    }

    // 2. Find user by email
    const existingUser = await User.findOne({ email });

    // 3. Check if user exist
    if (!existingUser) {
      return res.status(401).json({ message: `Password or email is invalid` });
    }

    // 4. Compare passwords
    const isMatch = await bcrypt.compare(password, existingUser.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Password or email is invalid" });
    }

    // 5. Generate access token
    const accessToken = jwt.sign(
      {
        id: existingUser._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "15m",
      }
    );
    // 6. Generate refresh token
    const refreshToken = jwt.sign(
      {
        id: existingUser._id,
      },
      process.env.JWT_REFRESH_SECRET,
      {
        expiresIn: "30d",
      }
    );

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);

    await User.updateOne(
      { _id: existingUser._id },
      { refreshToken: hashedRefreshToken }
    );

    res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      })
      .json({
        user: {
          id: existingUser._id,
          email: existingUser.email,
          name: existingUser.name,
        },
        accessToken,
      });
  } catch (err) {
    next(err);
  }
}

async function logoutUser(req, res, next) {
  try {
    // 1. Read refresh token from HttpOnly cookie
    const { refreshToken } = req.cookies;
    console.log(req.cookies);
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

    const isRefreshTokenMatch = await bcrypt.compare(
      refreshToken,
      user.refreshToken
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
    await User.updateOne(
      { _id: userId },
      {
        $unset: {
          refreshToken: "",
        },
      }
    );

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

    const isRefreshTokenMatch = await bcrypt.compare(
      refreshToken,
      user.refreshToken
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
        expiresIn: "15m",
      }
    );

    const newRefreshToken = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "30d" }
    );
    const hashedRefreshToken = await bcrypt.hash(newRefreshToken, 10);

    await User.updateOne(
      { _id: user._id },
      { refreshToken: hashedRefreshToken }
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

module.exports = { registerUser, loginUser, logoutUser, refreshToken };
