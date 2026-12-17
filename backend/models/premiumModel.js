const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Premium",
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
      planId: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "active",
        validate: { isIn: [["active", "expired", "cancelled"]] },
      },
      startsAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
      endsAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      provider: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: "none",
      },
      providerReference: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "subscriptions",
      underscored: false,
      timestamps: true,
      indexes: [{ fields: ["userId", "status"] }],
    }
  );
