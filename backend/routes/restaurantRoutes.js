const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { 
  restaurantDashboard, 
  getAllApprovedRestaurants,
  getRestaurantMenu 
} = require("../controllers/restaurantController");
const User = require("../models/User");
const {
  getMenuByRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require("../controllers/menuController");

// Public routes (no auth required) - for customers
// IMPORTANT: Order matters - specific routes must come before parameterized routes
router.get("/", getAllApprovedRestaurants); // GET all approved restaurants

// Protected routes (restaurant owners only) - must come before :restaurantId route
router.get("/dashboard", protect, authorize("restaurant"), restaurantDashboard);

router.get("/me", protect, authorize("restaurant"), async (req, res) => {
  try {
    const restaurant = await User.findByPk(req.user.id);

    if (!restaurant || restaurant.role !== "restaurant") {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    res.json(restaurant);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/me/location", protect, authorize("restaurant"), async (req, res) => {
  const { latitude, longitude, city } = req.body;

  try {
    const restaurant = await User.findByPk(req.user.id);

    if (!restaurant || restaurant.role !== "restaurant") {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    restaurant.latitude = latitude;
    restaurant.longitude = longitude;
    restaurant.city = city;
    await restaurant.save();

    res.json({ message: "Location updated", restaurant });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/menu", protect, authorize("restaurant"), getMenuByRestaurant);

router.post("/menu", protect, authorize("restaurant"), createMenuItem);

router.put("/menu/:id", protect, authorize("restaurant"), updateMenuItem);

router.delete("/menu/:id", protect, authorize("restaurant"), deleteMenuItem);

// Public route - must be after all specific routes
router.get("/:restaurantId/menu", getRestaurantMenu); // GET menu for a specific restaurant

module.exports = router;
