const { DataTypes } = require("sequelize");

module.exports = (sequelize) =>
  sequelize.define(
    "Contact",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      subject: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      status: {
        type: DataTypes.ENUM("new", "in_progress", "closed"),
        allowNull: false,
        defaultValue: "new",
      },
    },
    {
      tableName: "contact_messages",
      underscored: true,
      timestamps: true,
    }
  );
