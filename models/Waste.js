const mongoose = require("mongoose");

const wasteSchema = new mongoose.Schema({
  wasteType: {
    type: String,
    enum: ["organic", "plastic", "metal"],
    required: true,
  },

  quantity: {
    type: Number,
    required: true,
  },

  location: {
    type: String,
    required: true,
  },

  status: {
    type: String,
    enum: ["pending", "accepted", "rejected"],
    default: "pending",
  },

  generatorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  recyclerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Waste", wasteSchema);
