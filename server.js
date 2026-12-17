require("dotenv").config();
const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

const connectDB = require("./database/database");
const authRoutes = require("./routes/authRoutes");
const cors = require("cors");
const morgan = require("morgan");

app.use(morgan("dev"));

app.use(cors({ origin: "*" }));

app.use(express.json());
app.use(authRoutes);
connectDB();

app.listen(PORT, () => {
  console.log(`
    Server is Running on PORT: ${PORT}`);
});
