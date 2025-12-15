const restaurantDashboard = (req, res) => {
  res.json({
    message: `Welcome to Restaurant Dashboard, ${req.user.name}`,
  });
};

module.exports = { restaurantDashboard };
