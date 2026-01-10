const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { customerDashboard } = require("../controllers/customerController");
const User = require("../models/User");

// Customer-only route
router.get("/dashboard", protect, authorize("customer"), customerDashboard);

router.put("/:id/update-location", protect, authorize("customer"), async (req, res) => {
  const { id } = req.params;
  const { latitude, longitude, city } = req.body;

  try {
    const customer = await User.findByPk(id); // find user by ID
    if (!customer || customer.role !== "customer") {
      return res.status(404).json({ message: "Customer not found" });
    }

    customer.latitude = latitude;
    customer.longitude = longitude;
    customer.city = city;
    await customer.save();

    res.json({ message: "Location updated", customer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
