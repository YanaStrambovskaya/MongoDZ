const express = require("express");
const connectDB = require("./config/db");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const dotenv = require("dotenv");
dotenv.config();
const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors());
connectDB();

app.use("/api/products", productRoutes);

app.use("/auth", authRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on the port ${PORT}`);
});
