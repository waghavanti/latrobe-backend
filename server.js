const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();
const wasteRoutes = require("./routes/wasteRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/waste", wasteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/users", require("./routes/userRoutes"));




// 🔹 MongoDB connection (THIS MUST EXIST)
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

app.get("/", (req, res) => {
  res.send("GreenLink backend running");
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const requestRoutes = require("./routes/requestRoutes");

app.use("/api/requests", requestRoutes);

