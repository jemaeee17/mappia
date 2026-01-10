const MenuItem = require('../models/MenuItem');
const User = require('../models/User');

// GET all menu items for a restaurant
exports.getMenuByRestaurant = async (req, res) => {
  try {
    const restaurantId = req.user.id;
    const menuItems = await MenuItem.findAll({ where: { restaurantId } });
    res.json(menuItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// CREATE new menu item
exports.createMenuItem = async (req, res) => {
  try {
    console.log("REQ USER:", req.user);
    console.log("REQ BODY:", req.body);
    
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    const restaurantId = req.user.id; // the logged-in restaurant's UUID

    const { name, price, description, category, image, available } = req.body;

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: "Menu item name is required" });
    }

    if (price === undefined || price === null || price === '') {
      return res.status(400).json({ error: "Price is required" });
    }

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return res.status(400).json({ error: "Price must be a valid number greater than 0" });
    }

    const item = await MenuItem.create({
      name: name.trim(),
      price: priceNum,
      description: description || '',
      category: category || 'Main Course',
      image: image || '',
      available: available !== undefined ? available : true,
      restaurantId, // <-- assign restaurantId here
    });

    res.status(201).json(item);
  } catch (err) {
    console.error("Error creating menu item:", err);
    // Check for Sequelize validation errors
    if (err.name === 'SequelizeValidationError') {
      const messages = err.errors.map(e => e.message).join(', ');
      return res.status(400).json({ error: `Validation error: ${messages}` });
    }
    // Check for database connection errors
    if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeDatabaseError') {
      return res.status(500).json({ error: "Database error. Please check your database connection." });
    }
    res.status(500).json({ error: err.message || "Internal server error" });
  }
};


// UPDATE menu item
exports.updateMenuItem = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await MenuItem.findByPk(id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });

    await item.update(req.body);
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// DELETE menu item
exports.deleteMenuItem = async (req, res) => {
  const { id } = req.params;
  try {
    const item = await MenuItem.findByPk(id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });

    await item.destroy();
    res.json({ message: 'Menu item deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
