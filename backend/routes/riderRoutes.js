const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { riderDashboard } = require("../controllers/riderController");

// Rider-only route
router.get("/dashboard", protect, authorize("rider"), riderDashboard);

module.exports = router;
