const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    wasteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Waste",
      required: true
    },
    generatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    recyclerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    quantity: {
      type: Number,
      required: true
    },
    address: {
      type: String,
      required: true
    },
    transportation: {
      type: String,
      enum: ["Yes", "No"],
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending'
    }

  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);
