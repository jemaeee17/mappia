const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { restaurantDashboard } = require("../controllers/restaurantController");

// Restaurant-only route
router.get("/dashboard", protect, authorize("restaurant"), restaurantDashboard);

module.exports = router;
