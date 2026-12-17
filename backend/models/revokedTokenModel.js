const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "RevokedToken",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      jti: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      tableName: "revoked_tokens",
      underscored: true,
      timestamps: true,
      updatedAt: false,
    }
  );
