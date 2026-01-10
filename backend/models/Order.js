const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");

const Order = sequelize.define("Order", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  customerId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
    field: "customer_id",
  },
  restaurantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
    field: "restaurant_id",
  },
  riderId: {
    type: DataTypes.UUID,
    allowNull: true,
    references: {
      model: User,
      key: "id",
    },
    field: "rider_id",
  },
  items: {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
    comment: "Array of menu items with quantities",
  },
  subtotal: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
  },
  deliveryFee: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 2.0,
    field: "delivery_fee",
  },
  serviceFee: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 1.5,
    field: "service_fee",
  },
  total: {
    type: DataTypes.FLOAT,
    allowNull: false,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.ENUM(
      "Pending",
      "Preparing",
      "Ready",
      "Picked Up",
      "On The Way",
      "Delivered",
      "Cancelled"
    ),
    defaultValue: "Pending",
    allowNull: false,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: "orders",
  timestamps: true,
});

// Associate Order with User (Customer)
Order.belongsTo(User, { foreignKey: "customerId", as: "customer" });

// Associate Order with User (Restaurant)
Order.belongsTo(User, { foreignKey: "restaurantId", as: "restaurant" });

// Associate Order with User (Rider)
Order.belongsTo(User, { foreignKey: "riderId", as: "rider" });

module.exports = Order;

