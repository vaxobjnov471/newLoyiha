const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Favorite",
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
    },
    {
      tableName: "favorites",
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
