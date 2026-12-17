const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "CarImage",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      carId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      url: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
    },
    {
      tableName: "car_images",
      underscored: false,
      timestamps: true,
    }
  );
