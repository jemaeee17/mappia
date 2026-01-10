const User = require('../models/User');
const MenuItem = require('../models/MenuItem');

const restaurantDashboard = async (req, res) => {
  try {
    // req.user populated by auth middleware
    const user = await User.findOne({ where: { id: req.user.id, role: 'restaurant' } });

    if (!user) return res.status(404).json({ message: 'Restaurant not found' });

    if (user.approvalStatus !== 'approved') {
      // Block access if not approved
      return res.status(403).json({ message: 'Your account is pending admin approval.' });
    }

    // Generate initials
    const initials = user.name
      .split(' ')
      .map(w => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    res.json({
      id: user.id,
      name: user.name,
      initials,
      status: 'Open'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET all approved restaurants (for customers)
const getAllApprovedRestaurants = async (req, res) => {
  try {
    console.log('[GET /api/restaurants] Fetching approved restaurants...');
    const MenuItem = require('../models/MenuItem');
    
    // Get all approved restaurants - using approvalStatus (Sequelize will map to approval_status)
    const restaurants = await User.findAll({
      where: {
        role: 'restaurant',
        approvalStatus: 'approved'
      },
      attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city', 'createdAt']
    });

    console.log(`Found ${restaurants.length} approved restaurants`);

    // If no restaurants found, return empty array (not an error)
    if (restaurants.length === 0) {
      console.log('No approved restaurants found in database');
      return res.json([]);
    }

    // For each restaurant, get their menu items
    const restaurantsWithMenu = await Promise.all(
      restaurants.map(async (restaurant) => {
        const menuItems = await MenuItem.findAll({
          where: {
            restaurantId: restaurant.id,
            available: true
          },
          attributes: ['id', 'name', 'price', 'description', 'category', 'image', 'available'],
          order: [['category', 'ASC'], ['name', 'ASC']]
        });

        const avgPrice = menuItems.length > 0
          ? menuItems.reduce((sum, item) => sum + parseFloat(item.price || 0), 0) / menuItems.length
          : 0;

        return {
          id: restaurant.id,
          name: restaurant.name,
          cuisine: restaurant.city || 'Local',
          rating: 4.5, // Default rating - can be enhanced later
          time: '25-35', // Default delivery time
          image: `https://ui-avatars.com/api/?name=${encodeURIComponent(restaurant.name)}&background=FF6B35&color=fff&size=200`,
          menu: menuItems.map(item => ({
            id: item.id,
            name: item.name,
            price: parseFloat(item.price),
            description: item.description,
            category: item.category,
            image: item.image || '🍽️',
            available: item.available
          })),
          isPopular: menuItems.length > 5, // Mark as popular if has more than 5 items
          avgPrice,
          city: restaurant.city
        };
      })
    );

    console.log(`Returning ${restaurantsWithMenu.length} restaurants with menu data`);
    res.json(restaurantsWithMenu);
  } catch (err) {
    console.error('Error fetching restaurants:', err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
};

// GET menu items for a specific restaurant (public endpoint)
const getRestaurantMenu = async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const restaurant = await User.findOne({
      where: {
        id: restaurantId,
        role: 'restaurant',
        approvalStatus: 'approved'
      },
      attributes: ['id', 'name', 'email', 'latitude', 'longitude', 'city']
    });

    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const menuItems = await MenuItem.findAll({
      where: {
        restaurantId: restaurantId,
        available: true
      },
      attributes: ['id', 'name', 'price', 'description', 'category', 'image', 'available'],
      order: [['category', 'ASC'], ['name', 'ASC']]
    });

    res.json({
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        city: restaurant.city
      },
      menu: menuItems.map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        description: item.description,
        category: item.category,
        image: item.image || '🍽️',
        available: item.available
      }))
    });
  } catch (err) {
    console.error('Error fetching restaurant menu:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = { 
  restaurantDashboard,
  getAllApprovedRestaurants,
  getRestaurantMenu
};
