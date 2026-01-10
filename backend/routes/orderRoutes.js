const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  createOrder,
  getMyOrders,
  getRestaurantOrders,
  updateOrderStatus,
  getOrderById,
  getAvailableRiders,
  getRiderOrders
} = require('../controllers/orderController');

// All routes require authentication
router.use(protect);

// Customer routes
router.post('/', authorize('customer'), createOrder); // Create new order
router.get('/my-orders', authorize('customer'), getMyOrders); // Get customer's orders

// Restaurant routes
router.get('/restaurant', authorize('restaurant'), getRestaurantOrders); // Get restaurant's orders
router.get('/riders/available', authorize('restaurant'), getAvailableRiders); // Get available riders sorted by distance

// Rider routes
router.get('/rider', authorize('rider'), getRiderOrders); // Get rider's orders

// Shared routes
router.get('/:id', getOrderById); // Get single order (accessible by customer, restaurant, admin)
router.patch('/:id/status', updateOrderStatus); // Update order status (accessible by restaurant, admin)

module.exports = router;

