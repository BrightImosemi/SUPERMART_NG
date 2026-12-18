require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const app = express();
const PORT = process.env.PORT || 3000;

const connectDB = require("./database/database");

app.use(morgan("dev"));
app.use(cors({ origin: "*" }));


const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");

app.use(express.json());
app.use(authRoutes);
app.use(cartRoutes);
app.use(categoryRoutes);
app.use(productRoutes);

connectDB();

app.listen(PORT, () => {
  console.log(`
    Server is Running on PORT: ${PORT}`);
});
