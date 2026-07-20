const dotenv = require("dotenv");
const mongoose = require("mongoose");
dotenv.config();

async function connectDb() {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

module.exports = connectDb;
