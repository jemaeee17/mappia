const Order = require('../models/Order');
const User = require('../models/User');
const { Op } = require('sequelize');

// CREATE new order
exports.createOrder = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const customerId = req.user.id;
    const { items, address, notes } = req.body;

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item" });
    }

    // Get restaurant ID from first item (all items should be from same restaurant)
    const restaurantId = items[0].restaurantId;
    if (!restaurantId) {
      return res.status(400).json({ error: "Restaurant ID is required" });
    }

    // Verify all items are from the same restaurant
    const allSameRestaurant = items.every(item => item.restaurantId === restaurantId);
    if (!allSameRestaurant) {
      return res.status(400).json({ error: "All items must be from the same restaurant" });
    }

    // Verify restaurant exists and is approved
    const restaurant = await User.findOne({
      where: {
        id: restaurantId,
        role: 'restaurant',
        approvalStatus: 'approved'
      }
    });

    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found or not approved" });
    }

    // Calculate totals
    const subtotal = items.reduce((sum, item) => {
      const quantity = item.quantity || 1;
      return sum + (parseFloat(item.price) * quantity);
    }, 0);

    const deliveryFee = 2.0;
    const serviceFee = 1.5;
    const total = subtotal + deliveryFee + serviceFee;

    // Parse payment method from notes
    const paymentInfo = notes || '';
    const paymentMethod = paymentInfo.includes('Online') ? 'Online Payment' : 
                         paymentInfo.includes('Cash') ? 'Cash on Delivery' : 'Not specified';

    // Create order
    const order = await Order.create({
      customerId,
      restaurantId,
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: item.quantity || 1,
        image: item.image || '',
        description: item.description || ''
      })),
      subtotal,
      deliveryFee,
      serviceFee,
      total,
      status: 'Pending',
      address: address || req.user.city || 'Address not provided',
      notes: paymentInfo || `Payment Method: ${paymentMethod}`
    });

    // Fetch the order with associations
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'restaurant', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.status(201).json(orderWithDetails);
  } catch (err) {
    console.error('Error creating order:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET orders for the logged-in customer
exports.getMyOrders = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const orders = await Order.findAll({
      where: { customerId: req.user.id },
      include: [
        { model: User, as: 'restaurant', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (err) {
    console.error('Error fetching orders:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET orders for a restaurant
exports.getRestaurantOrders = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const orders = await Order.findAll({
      where: { restaurantId: req.user.id },
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'rider', attributes: ['id', 'name', 'email'], required: false }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(orders);
  } catch (err) {
    console.error('Error fetching restaurant orders:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET orders for a rider
exports.getRiderOrders = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const riderId = req.user.id;

    // Get all orders assigned to this rider (any status)
    // The frontend will filter by status (Ready = available, Picked Up/On The Way = active, Delivered = history)
    const orders = await Order.findAll({
      where: {
        riderId: riderId
      },
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city'] },
        { model: User, as: 'restaurant', attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log(`Found ${orders.length} orders for rider ${riderId}`);
    res.json(orders);
  } catch (err) {
    console.error('Error fetching rider orders:', err);
    res.status(500).json({ error: err.message });
  }
};

// Helper function to calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
};

// GET available riders sorted by distance from restaurant
exports.getAvailableRiders = async (req, res) => {
  try {
    console.log('getAvailableRiders called by user:', req.user.id, req.user.role);
    
    // Get restaurant location from the authenticated user (restaurant)
    const restaurant = await User.findByPk(req.user.id);
    console.log('Restaurant found:', restaurant ? 'Yes' : 'No');
    console.log('Restaurant location:', restaurant?.latitude, restaurant?.longitude);
    
    if (!restaurant || !restaurant.latitude || !restaurant.longitude) {
      console.log('Restaurant location not set');
      return res.status(400).json({ 
        error: "Restaurant location not set. Please set your restaurant location (latitude/longitude) in your profile first." 
      });
    }

    const restaurantLat = parseFloat(restaurant.latitude);
    const restaurantLon = parseFloat(restaurant.longitude);
    console.log('Restaurant coordinates:', restaurantLat, restaurantLon);

    // First, let's check all riders to debug
    const allRiders = await User.findAll({
      where: { role: 'rider' },
      attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city', 'approvalStatus']
    });
    console.log('All riders in database:', allRiders.length);
    allRiders.forEach((rider, idx) => {
      console.log(`Rider ${idx + 1}:`, {
        id: rider.id,
        name: rider.name,
        approvalStatus: rider.approvalStatus,
        latitude: rider.latitude,
        longitude: rider.longitude,
        hasLocation: !!(rider.latitude && rider.longitude)
      });
    });

    // Fetch all approved riders (with or without location)
    const approvedRiders = allRiders.filter(rider => {
      return rider.approvalStatus === 'approved';
    });

    console.log('Approved riders:', approvedRiders.length);

    // Calculate distance for each rider
    const ridersWithDistance = approvedRiders.map(rider => {
      const riderLat = rider.latitude ? parseFloat(rider.latitude) : null;
      const riderLon = rider.longitude ? parseFloat(rider.longitude) : null;
      
      // If rider has location, calculate distance
      // If not, use a large distance value so they appear at the end
      let distance = null;
      if (riderLat != null && riderLon != null && !isNaN(riderLat) && !isNaN(riderLon)) {
        distance = calculateDistance(restaurantLat, restaurantLon, riderLat, riderLon);
      } else {
        // Use a very large distance so riders without location appear last
        distance = 999999;
      }
      
      return {
        id: rider.id,
        name: rider.name,
        email: rider.email,
        city: rider.city || 'Unknown',
        latitude: rider.latitude,
        longitude: rider.longitude,
        hasLocation: !!(riderLat != null && riderLon != null && !isNaN(riderLat) && !isNaN(riderLon)),
        distance: distance === 999999 ? null : parseFloat(distance.toFixed(2)) // null if no location, otherwise distance in km
      };
    });

    // Sort by distance (nearest first), riders without location go to the end
    ridersWithDistance.sort((a, b) => {
      if (a.distance === null && b.distance === null) return 0;
      if (a.distance === null) return 1; // a goes to end
      if (b.distance === null) return -1; // b goes to end
      return a.distance - b.distance;
    });

    console.log('Returning', ridersWithDistance.length, 'riders sorted by distance');
    res.json(ridersWithDistance);
  } catch (err) {
    console.error('Error fetching available riders:', err);
    res.status(500).json({ error: err.message });
  }
};

// UPDATE order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, riderId } = req.body;

    const validStatuses = ['Pending', 'Preparing', 'Ready', 'Picked Up', 'On The Way', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const order = await Order.findByPk(id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user has permission
    if (req.user.role === 'restaurant' && order.restaurantId !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to update this order" });
    }
    
    // Check if rider is authorized to update this order (if order is assigned to them)
    if (req.user.role === 'rider') {
      if (order.riderId !== req.user.id && order.riderId !== null) {
        return res.status(403).json({ error: "Not authorized to update this order" });
      }
    }

    // If status is Ready and riderId is provided, assign the rider
    const updateData = { status };
    if (status === 'Ready') {
      if (riderId) {
        // Verify rider exists and is approved
        const rider = await User.findOne({
          where: {
            id: riderId,
            role: 'rider',
            approvalStatus: 'approved'
          }
        });
        
        if (!rider) {
          return res.status(404).json({ error: "Rider not found or not approved" });
        }
        
        updateData.riderId = riderId;
      } else if (riderId === null) {
        // Allow removing rider assignment (set to null)
        updateData.riderId = null;
      }
    }

    await order.update(updateData);

    const updatedOrder = await Order.findByPk(id, {
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city'] },
        { model: User, as: 'restaurant', attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city'] },
        { model: User, as: 'rider', attributes: ['id', 'name', 'email'], required: false }
      ]
    });

    res.json(updatedOrder);
  } catch (err) {
    console.error('Error updating order status:', err);
    res.status(500).json({ error: err.message });
  }
};

// GET single order by ID
exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findByPk(id, {
      include: [
        { model: User, as: 'customer', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'restaurant', attributes: ['id', 'name', 'email'] }
      ]
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // Check if user has permission
    if (req.user.role === 'customer' && order.customerId !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to view this order" });
    }
    if (req.user.role === 'restaurant' && order.restaurantId !== req.user.id) {
      return res.status(403).json({ error: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (err) {
    console.error('Error fetching order:', err);
    res.status(500).json({ error: err.message });
  }
};

