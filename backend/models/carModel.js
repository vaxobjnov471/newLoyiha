const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Car",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      sellerId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      brand: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      model: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1886, max: 2100 },
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0 },
      },
      mileage: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 },
      },
      fuel: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "petrol",
        field: "fuelType",
      },
      transmission: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "automatic",
      },
      bodyType: {
        type: DataTypes.STRING(30),
        allowNull: false,
        defaultValue: "sedan",
      },
      color: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: "white",
      },
      city: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      address: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      landmark: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      contactPhone: {
        type: DataTypes.STRING(32),
        allowNull: true,
      },
      contactName: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      contactMethods: {
        type: DataTypes.JSONB,
        allowNull: false,
        defaultValue: ["phone"],
      },
      negotiable: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      exchangePossible: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
        defaultValue: "",
      },
    },
    {
      tableName: "cars",
      underscored: false,
      timestamps: true,
    }
  );
