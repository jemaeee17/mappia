const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { customerDashboard } = require("../controllers/customerController");

// Customer-only route
router.get("/dashboard", protect, authorize("customer"), customerDashboard);

module.exports = router;
