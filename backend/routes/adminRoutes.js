const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const User = require("../models/User");
const { Op } = require("sequelize");

// Admin-only route
router.get("/dashboard", protect, authorize("admin"), (req, res) => {
  res.json({ message: `Welcome to Admin Dashboard, ${req.user.name}` });
});

// GET /api/admin/pending-count
router.get(
  "/pending-count",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const pendingCount = await User.count({
        where: {
          approval_status: "pending",
          role: { [Op.in]: ["restaurant", "rider"] }
        }
      });

      res.json({ pendingCount });
    } catch (err) {
      console.error("Failed to fetch pending count", err);
      res.status(500).json({ error: "Failed to fetch pending count" });
    }
  }
);

// GET approved users
router.get(
  "/approved-users",
  protect,
  authorize("admin"),
  async (req, res) => {
    try {
      const approvedUsers = await User.findAll({
        where: {
          approval_status: "approved",
          role: { [Op.in]: ["restaurant", "rider", "customer"] }, // include roles you want
        },
      });
      res.json(approvedUsers);
    } catch (err) {
      console.error("Failed to fetch approved users:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// GET all non-customer users (for admin table)
router.get(
  "/users",
  protect,
  authorize("admin"),
  async (req, res) => {
    const users = await User.findAll({
      where: {
        role: { [Op.in]: ["restaurant", "rider", "customer"] },
      },
    });
    res.json(users);
  }
);

// Approve a user
router.put("/approve/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.approvalStatus = "approved"; // ✅ THIS
    await user.save();

    res.json({ message: "User approved", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// Reject a user
router.put("/reject/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.approval_status = "rejected";
    await user.save();

    res.json({ message: "User rejected", user });
  } catch (err) {
    console.error("Failed to reject user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
