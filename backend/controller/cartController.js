const { Op } = require("sequelize");
const { Cart, Car, Order, sequelize } = require("../models");
const HttpError = require("../utils/httpError");

function serializeCar(car) {
  if (!car) return null;
  const value = car.toJSON();
  value.price = Number(value.price);
  value.id = String(value.id);
  value.sellerId = value.sellerId == null ? null : String(value.sellerId);
  return value;
}

async function getCartPayload(userId) {
  const rows = await Cart.findAll({
    where: { userId },
    include: [{ model: Car, as: "car", required: true }],
    order: [["createdAt", "DESC"]],
  });

  const items = rows.map((row) => {
    const value = row.toJSON();
    value.id = String(value.id);
    value.userId = String(value.userId);
    value.carId = String(value.carId);
    value.car = serializeCar(row.car);
    return value;
  });
  const total = items.reduce(
    (sum, item) => sum + Number(item.car.price) * item.quantity,
    0
  );

  return {
    items,
    carIds: items.map((item) => item.carId),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    total,
  };
}

async function getCart(req, res, next) {
  try {
    return res.status(200).json(await getCartPayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

async function addToCart(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const car = await Car.findByPk(req.body.carId, {
      attributes: ["id"],
      transaction,
    });
    if (!car) {
      throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
    }

    const [item, created] = await Cart.findOrCreate({
      where: { userId: req.user.id, carId: req.body.carId },
      defaults: {
        userId: req.user.id,
        carId: req.body.carId,
        quantity: req.body.quantity,
      },
      transaction,
    });

    if (!created) {
      await item.increment("quantity", {
        by: req.body.quantity,
        transaction,
      });
      await item.reload({ transaction });
    }

    await transaction.commit();
    return res.status(201).json(await getCartPayload(req.user.id));
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

async function toggleCart(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const existing = await Cart.findOne({
      where: { userId: req.user.id, carId: req.body.carId },
      transaction,
    });

    if (existing) {
      await existing.destroy({ transaction });
    } else {
      const car = await Car.findByPk(req.body.carId, {
        attributes: ["id"],
        transaction,
      });
      if (!car) {
        throw new HttpError(404, "CAR_NOT_FOUND", "Car not found.");
      }
      await Cart.create(
        { userId: req.user.id, carId: req.body.carId, quantity: 1 },
        { transaction }
      );
    }

    await transaction.commit();
    return res.status(200).json(await getCartPayload(req.user.id));
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

async function updateCartItem(req, res, next) {
  try {
    const item = await Cart.findOne({
      where: {
        userId: req.user.id,
        [Op.or]: [{ id: req.params.id }, { carId: req.params.id }],
      },
    });
    if (!item) {
      throw new HttpError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
    }

    await item.update({ quantity: req.body.quantity });
    return res.status(200).json(await getCartPayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

async function removeCartItem(req, res, next) {
  try {
    const deleted = await Cart.destroy({
      where: {
        userId: req.user.id,
        [Op.or]: [{ id: req.params.id }, { carId: req.params.id }],
      },
    });
    if (!deleted) {
      throw new HttpError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
    }

    return res.status(200).json(await getCartPayload(req.user.id));
  } catch (error) {
    return next(error);
  }
}

async function clearCart(req, res, next) {
  try {
    await Cart.destroy({ where: { userId: req.user.id } });
    return res.status(200).json({
      items: [],
      carIds: [],
      count: 0,
      total: 0,
    });
  } catch (error) {
    return next(error);
  }
}

async function checkoutCart(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const payload = await getCartPayload(req.user.id);
    if (payload.items.length === 0) {
      throw new HttpError(400, "CART_EMPTY", "Cart is empty.");
    }

    const order = await Order.create(
      {
        userId: req.user.id,
        customerName: req.body.customerName,
        customerPhone: req.body.customerPhone,
        note: req.body.note || "",
        items: payload.items,
        total: payload.total,
        status: "pending",
      },
      { transaction }
    );

    await Cart.destroy({
      where: { userId: req.user.id },
      transaction,
    });
    await transaction.commit();

    const orderResponse = order.toJSON();
    orderResponse.id = String(orderResponse.id);
    orderResponse.userId = String(orderResponse.userId);
    orderResponse.total = Number(orderResponse.total);
    return res.status(201).json({ order: orderResponse });
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

module.exports = {
  getCart,
  addToCart,
  toggleCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  checkoutCart,
};
