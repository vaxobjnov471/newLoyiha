const { Op } = require("sequelize");
const { Favorite, Car } = require("../models");
const HttpError = require("../utils/httpError");

function serializeCar(car) {
  if (!car) return null;
  const value = car.toJSON();
  value.price = Number(value.price);
  value.id = String(value.id);
  value.sellerId = value.sellerId == null ? null : String(value.sellerId);
  return value;
}

async function getFavorites(req, res, next) {
  try {
    const favorites = await Favorite.findAll({
      where: { userId: req.user.id },
      include: [{ model: Car, as: "car", required: true }],
      order: [["createdAt", "DESC"]],
    });

    const items = favorites.map((favorite) => ({
      id: favorite.id,
      carId: String(favorite.carId),
      car: serializeCar(favorite.car),
      createdAt: favorite.createdAt,
    }));

    return res.status(200).json({
      items,
      carIds: items.map((item) => item.carId),
    });
  } catch (error) {
    return next(error);
  }
}

async function addFavorite(req, res, next) {
  try {
    const car = await Car.findByPk(req.body.carId, { attributes: ["id"] });
    if (!car) {
      throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
    }

    await Favorite.findOrCreate({
      where: { userId: req.user.id, carId: req.body.carId },
      defaults: { userId: req.user.id, carId: req.body.carId },
    });

    return res.status(201).json(await getFavoritePayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

async function getFavoritePayload(userId) {
  const favorites = await Favorite.findAll({
    where: { userId },
    include: [{ model: Car, as: "car", required: true }],
    order: [["createdAt", "DESC"]],
  });
  const items = favorites.map((favorite) => ({
    id: favorite.id,
    carId: String(favorite.carId),
    car: serializeCar(favorite.car),
    createdAt: favorite.createdAt,
  }));
  return { items, carIds: items.map((item) => item.carId) };
}

async function toggleFavorite(req, res, next) {
  try {
    const existing = await Favorite.findOne({
      where: { userId: req.user.id, carId: req.body.carId },
    });
    if (existing) {
      await existing.destroy();
    } else {
      const car = await Car.findByPk(req.body.carId, { attributes: ["id"] });
      if (!car) {
        throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
      }
      await Favorite.create({ userId: req.user.id, carId: req.body.carId });
    }

    return res.status(200).json(await getFavoritePayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

async function removeFavorite(req, res, next) {
  try {
    const deleted = await Favorite.destroy({
      where: {
        userId: req.user.id,
        [Op.or]: [{ id: req.params.id }, { carId: req.params.id }],
      },
    });
    if (!deleted) {
      throw new HttpError(404, "FAVORITE_NOT_FOUND", "Favorite not found.");
    }

    return res.status(200).json(await getFavoritePayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getFavorites,
  addFavorite,
  toggleFavorite,
  removeFavorite,
};
