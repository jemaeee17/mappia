const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");

// Admin-only route
router.get("/dashboard", protect, authorize("admin"), (req, res) => {
  res.json({ message: `Welcome to Admin Dashboard, ${req.user.name}` });
});

module.exports = router;
