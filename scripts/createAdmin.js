// const { register } = require("../services/auth.service");
const User = require("../models/userModel");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");

async function createAdmin() {
  console.log("Creating admin user...");
  const email = process.argv[2] || process.env.ADMIN_EMAIL;
  const password = process.argv[3] || process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error(
      "Please provide email and password as command line arguments or set them in environment variables."
    );
    process.exit(1);
  }

  try {
    await connectDB();
    const user = await User.findOne({ email: email });

    if (user) {
      console.error(`User with email ${email} already exist`);
      process.exit(1);
    }

    const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds (a good default)
    const userId = new mongoose.Types.ObjectId();

    await User.create({
      _id: userId,
      email,
      password: hashedPassword,
      role: "admin", // Set role to Admin
    });

    console.log("Admin created successfully.");
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(err);
    await mongoose.connection.close();
    process.exit(1);
  }
}

createAdmin();
