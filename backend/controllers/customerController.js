const customerDashboard = (req, res) => {
  res.json({
    message: `Welcome to Customer Dashboard, ${req.user.name}`,
  });
};

module.exports = { customerDashboard };
