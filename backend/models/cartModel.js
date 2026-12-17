const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Cart",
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
      carId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
        validate: { min: 1, max: 99 },
      },
    },
    {
      tableName: "cart_items",
      underscored: false,
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ["userId", "carId"],
        },
      ],
    }
  );
