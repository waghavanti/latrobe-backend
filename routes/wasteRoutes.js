const express = require("express");
const router = express.Router();
const Waste = require("../models/Waste");
const User = require("../models/User");
const sendEmail = require("../utils/email");


// =======================================================
// 1️⃣ GENERATOR ADDS WASTE
// =======================================================
router.post("/add", async (req, res) => {
  try {
    const { wasteType } = req.body;

    const waste = new Waste(req.body);
    await waste.save();

    // 🔔 EMAIL TO ALL RECYCLERS
    const recyclers = await User.find({ role: "recycler" });
    console.log("Found recyclers:", recyclers.length);

    for (const r of recyclers) {
      await sendEmail(
        r.email,
        "New Waste Available on GreenLink",
        `A new ${wasteType} waste request has been added. Please login to review.`
      );
    }

    res.status(201).json({
      message: "Waste added successfully",
      waste
    });

  } catch (error) {
    console.error("Add waste error:", error);
    res.status(500).json({ error: error.message });
  }
});


// =======================================================
// 2️⃣ GET ALL WASTES (🔥 VERY IMPORTANT 🔥)
// =======================================================
router.get("/", async (req, res) => {
  try {
    const wastes = await Waste.find().sort({ createdAt: -1 });
    res.json(wastes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =======================================================
// 3️⃣ GET WASTES BY GENERATOR
// =======================================================
router.get("/generator/:id", async (req, res) => {
  try {
    const wastes = await Waste.find({ generatorId: req.params.id });
    res.json(wastes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =======================================================
// 4️⃣ RECYCLER ACCEPTS WASTE
// =======================================================
// 3️⃣ Recycler REJECTS waste (NON-DESTRUCTIVE)
router.put("/reject/:id", async (req, res) => {
  try {
    res.json({
      message: "Recycler declined this waste. It remains pending for other recyclers."
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



// =======================================================
// 5️⃣ RECYCLER REJECTS WASTE
// =======================================================
router.put("/accept/:id", async (req, res) => {
  try {
    const { recyclerId } = req.body;

    const waste = await Waste.findById(req.params.id);

    if (!waste) {
      return res.status(404).json({ message: "Waste not found" });
    }

    // 🔒 If already accepted, block others
    if (waste.status === "accepted") {
      return res.status(400).json({
        message: "This waste has already been accepted by another recycler"
      });
    }

    waste.status = "accepted";
    waste.recyclerId = recyclerId;
    await waste.save();

    // 🔔 Notify generator (ONLY if generator exists)
    if (waste.generatorId) {
      const generator = await User.findById(waste.generatorId);

      if (generator?.email) {
        await sendEmail(
          generator.email,
          "Waste Accepted",
          `Your ${waste.wasteType} waste has been accepted by a recycler.`
        );
      }
    }

    res.json({
      message: "Waste accepted successfully",
      waste
    });

  } catch (error) {
    console.error("❌ Accept waste error:", error);
    res.status(500).json({ error: error.message });
  }
});


module.exports = router;
