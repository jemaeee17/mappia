const express = require("express");
const cors = require("cors");
require("dotenv").config();


const { connectDB, sequelize } = require("./config/db");


const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const riderRoutes = require("./routes/riderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:8080",
  credentials: true
}));
app.use(express.json());

app.use("/api/auth", authRoutes); 
app.use("/api/admin", adminRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/rider", riderRoutes);
app.use("/api/customer", customerRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Mappia API is running");
});

connectDB();

sequelize.sync({ alter: true }) // or { force: false }
  .then(() => console.log("All models were synchronized successfully"))
  .catch(err => console.error("Error syncing models:", err));

// Port
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
// End of file