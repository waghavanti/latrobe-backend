const express = require("express");
const router = express.Router();

const Request = require("../models/Request");
const Waste = require("../models/Waste");

/* =========================================================
   1️⃣ Recycler sends request to Generator
   ========================================================= */
router.post("/send", async (req, res) => {
  try {
    console.log("REQUEST BODY:", req.body);

    const {
      wasteId,
      generatorId,
      recyclerId,
      quantity,
      address,
      transportation
    } = req.body;

    // 🔒 Basic validation
    if (
      !wasteId ||
      !generatorId ||
      !recyclerId ||
      quantity === undefined ||
      !address ||
      !transportation
    ) {
      return res.status(400).json({
        message: "Missing required fields"
      });
    }

    // 🔒 Recycler cannot request own waste
    if (generatorId.toString() === recyclerId.toString()) {
      return res.status(400).json({
        message: "You cannot request your own waste"
      });
    }

    // 🔒 Prevent duplicate request by same recycler
    const existing = await Request.findOne({
      wasteId,
      recyclerId
    });

    if (existing) {
      return res.status(400).json({
        message: "Request already sent"
      });
    }

    // ✅ Create new request with ALL required fields
    const newRequest = new Request({
      wasteId,
      generatorId,
      recyclerId,
      quantity,
      address,
      transportation,
      status: "pending"
    });

    await newRequest.save();

    res.status(201).json({
      message: "Request sent successfully"
    });

  } catch (err) {
    console.error("SEND REQUEST ERROR 👉", err);
    res.status(500).json({
      error: err.message
    });
  }
});

/* =========================================================
   2️⃣ Recycler fetches his sent requests
   ========================================================= */
router.get("/recycler/:recyclerId", async (req, res) => {
  try {
    const requests = await Request.find({
      recyclerId: req.params.recyclerId
    }).populate("wasteId");

    res.json(requests);
  } catch (err) {
    console.error("Get recycler requests error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* =========================================================
   3️⃣ Generator fetches received requests
   ========================================================= */
router.get("/generator/:generatorId", async (req, res) => {
  try {
    const requests = await Request.find({
      generatorId: req.params.generatorId
    })
      .populate("wasteId")
      .populate("recyclerId");

    res.json(requests);
  } catch (err) {
    console.error("Get generator requests error:", err);
    res.status(500).json({ error: err.message });
  }
});

/* =========================================================
   4️⃣ Generator ACCEPTS a request
   ========================================================= */
router.put("/accept/:requestId", async (req, res) => {
  try {
    const request = await Request.findById(req.params.requestId);

    // 👇 THIS LINE IS THE CULPRIT
    await Request.updateMany(
      { wasteId: request.wasteId, _id: { $ne: request._id } },
      { status: "rejected" }
    );

    request.status = "accepted";
    await request.save();

    res.json({ message: "Request accepted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =========================================================
   5️⃣ Generator REJECTS a request
   ========================================================= */
router.put("/reject/:requestId", async (req, res) => {
  try {
    const request = await Request.findById(req.params.requestId);

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = "rejected";
    await request.save();

    res.json({ message: "Request rejected" });

  } catch (err) {
    console.error("Reject request error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;  