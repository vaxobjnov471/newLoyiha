const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Order",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      customerName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      customerPhone: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      note: {
        type: DataTypes.STRING(500),
        allowNull: false,
        defaultValue: "",
      },
      items: {
        type: DataTypes.JSONB,
        allowNull: false,
      },
      total: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending",
        validate: { isIn: [["pending", "confirmed", "cancelled", "completed"]] },
      },
    },
    {
      tableName: "orders",
      underscored: false,
      timestamps: true,
    }
  );
