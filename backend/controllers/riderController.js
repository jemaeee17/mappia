const riderDashboard = (req, res) => {
  res.json({
    message: `Welcome to Rider Dashboard, ${req.user.name}`,
  });
};

module.exports = { riderDashboard };
