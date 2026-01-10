const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { riderDashboard } = require("../controllers/riderController");
const User = require("../models/User");

// Rider-only route
router.get("/dashboard", protect, authorize("rider"), riderDashboard);

// Get current rider info
router.get("/me", protect, authorize("rider"), async (req, res) => {
  try {
    const rider = await User.findByPk(req.user.id);

    if (!rider || rider.role !== "rider") {
      return res.status(404).json({ message: "Rider not found" });
    }

    res.json(rider);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id/update-location", protect, authorize("rider"), async (req, res) => {
  const { id } = req.params;
  const { latitude, longitude, city } = req.body;

  try {
    const rider = await User.findByPk(id);
    if (!rider || rider.role !== "rider") {
      return res.status(404).json({ message: "Rider not found" });
    }

    rider.latitude = latitude;
    rider.longitude = longitude;
    rider.city = city;
    await rider.save();

    res.json({ message: "Location updated", rider });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
