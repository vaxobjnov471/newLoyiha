const sequelize = require("../config/database");
const defineUser = require("./userModel");
const definePremium = require("./premiumModel");
const defineCar = require("./carModel");
const defineCarImage = require("./carImageModel");
const defineCart = require("./cartModel");
const defineFavorite = require("./favoriteModel");
const defineContact = require("./contactModel");
const defineOrder = require("./orderModel");
const defineRevokedToken = require("./revokedTokenModel");

const db = {
  sequelize,
  User: defineUser(sequelize),
  Premium: definePremium(sequelize),
  Car: defineCar(sequelize),
  CarImage: defineCarImage(sequelize),
  Cart: defineCart(sequelize),
  Favorite: defineFavorite(sequelize),
  Contact: defineContact(sequelize),
  Order: defineOrder(sequelize),
  RevokedToken: defineRevokedToken(sequelize),
};

const bcrypt = require("bcryptjs");

db.User.hasMany(db.Car, {
  as: "cars",
  foreignKey: "sellerId",
  onDelete: "SET NULL",
});
db.Car.belongsTo(db.User, {
  as: "seller",
  foreignKey: "sellerId",
  onDelete: "SET NULL",
});
db.Car.hasMany(db.CarImage, {
  as: "carImages",
  foreignKey: "carId",
  onDelete: "CASCADE",
});
db.CarImage.belongsTo(db.Car, {
  as: "car",
  foreignKey: "carId",
  onDelete: "CASCADE",
});

db.User.hasMany(db.Cart, {
  as: "cartItems",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Cart.belongsTo(db.User, {
  as: "user",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Car.hasMany(db.Cart, {
  as: "cartItems",
  foreignKey: "carId",
  onDelete: "CASCADE",
});
db.Cart.belongsTo(db.Car, {
  as: "car",
  foreignKey: "carId",
  onDelete: "CASCADE",
});

db.User.hasMany(db.Favorite, {
  as: "favorites",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Favorite.belongsTo(db.User, {
  as: "user",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Car.hasMany(db.Favorite, {
  as: "favorites",
  foreignKey: "carId",
  onDelete: "CASCADE",
});
db.Favorite.belongsTo(db.Car, {
  as: "car",
  foreignKey: "carId",
  onDelete: "CASCADE",
});

db.User.hasMany(db.Premium, {
  as: "subscriptions",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Premium.belongsTo(db.User, {
  as: "user",
  foreignKey: "userId",
  onDelete: "CASCADE",
});

db.User.hasMany(db.RevokedToken, {
  as: "revokedTokens",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.RevokedToken.belongsTo(db.User, {
  as: "user",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.User.hasMany(db.Order, {
  as: "orders",
  foreignKey: "userId",
  onDelete: "CASCADE",
});
db.Order.belongsTo(db.User, {
  as: "user",
  foreignKey: "userId",
  onDelete: "CASCADE",
});

db.syncMissingTables = async () => {
  await sequelize.sync({ alter: false, force: false });
};

db.syncDatabase = async () => {
  if (process.env.DB_SYNC === "true") {
    await db.syncMissingTables();
  }

  if (process.env.SEED_DEMO_DATA !== "false") {
    const demoUsers = [
      {
        name: "AvtoUz User",
        email: process.env.SEED_USER_EMAIL || "user@avto.uz",
        password: process.env.SEED_USER_PASSWORD || "user123",
        role: "user",
        plan: "free",
      },
      {
        name: "AvtoUz Admin",
        email: process.env.SEED_ADMIN_EMAIL || "admin@avto.uz",
        password: process.env.SEED_ADMIN_PASSWORD || "admin123",
        role: "admin",
        plan: "dealer",
      },
    ];

    for (const demoUser of demoUsers) {
      const email = demoUser.email.trim().toLowerCase();
      const existing = await db.User.findOne({ where: { email } });
      if (!existing) {
        await db.User.create({
          name: demoUser.name,
          email,
          passwordHash: await bcrypt.hash(demoUser.password, 12),
          role: demoUser.role,
          plan: demoUser.plan,
        });
      }
    }
  }
};

module.exports = db;