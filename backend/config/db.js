const { Sequelize } = require("sequelize");
require("dotenv").config();

// Create a Sequelize instance using environment variables
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: "postgres",
    logging: false, // set to true if you want SQL logs
  }
);

// Function to test DB connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("PostgreSQL connected");
  } catch (err) {
    console.error("Unable to connect to PostgreSQL:", err);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
