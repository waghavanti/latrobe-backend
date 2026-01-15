const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const wasteRoutes = require("./routes/wasteRoutes");
const userRoutes = require("./routes/userRoutes");
const requestRoutes = require("./routes/requestRoutes");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());

// ✅ Routes
app.use("/api/waste", wasteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/requests", requestRoutes);

// ✅ Health check
app.get("/", (req, res) => {
  res.send("GreenLink backend running");
});

// ✅ MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// 🔴 IMPORTANT FOR VERCEL
module.exports = app;
