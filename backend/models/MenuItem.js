const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User"); 

const MenuItem = sequelize.define("MenuItem", {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: "Main Course",
  },
  image: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  restaurantId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: User,
      key: "id",
    },
    onDelete: "CASCADE",
  },
}, {
  tableName: "menu_items",
  timestamps: true,
});

// Associate MenuItem with User
MenuItem.belongsTo(User, { foreignKey: "restaurantId", as: "restaurant" });

module.exports = MenuItem;
