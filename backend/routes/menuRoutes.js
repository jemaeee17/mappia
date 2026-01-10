const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const menuController = require('../controllers/menuController');

// Restaurant menu routes (protected)
router.get(
  '/',
  protect,
  authorize('restaurant'),
  menuController.getMenuByRestaurant
);

router.post(
  '/',
  protect,
  authorize('restaurant'),
  menuController.createMenuItem
);

router.patch(
  '/:id',
  protect,
  authorize('restaurant'),
  menuController.updateMenuItem
);

router.delete(
  '/:id',
  protect,
  authorize('restaurant'),
  menuController.deleteMenuItem
);

module.exports = router;
