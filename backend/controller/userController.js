const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { User } = require("../models");
const { getPagination } = require("../utils/pagination");
const { serializeUser } = require("../utils/userSerializer");
const HttpError = require("../utils/httpError");

async function getUsers(req, res, next) {
  try {
    const { page, limit, offset } = getPagination(req.query);
    const search = req.query.search?.trim();
    const where = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { email: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : undefined;

    const result = await User.findAndCountAll({
      where,
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      users: result.rows.map(serializeUser),
      pagination: {
        page,
        limit,
        total: result.count,
        pages: Math.ceil(result.count / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function getUserById(req, res, next) {
  try {
    if (req.user.role !== "admin" && req.user.id !== Number(req.params.id)) {
      throw new HttpError(403, "FORBIDDEN", "You cannot view this user.");
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
    }

    return res.status(200).json({ user: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    if (req.user.role !== "admin" && req.user.id !== Number(req.params.id)) {
      throw new HttpError(403, "FORBIDDEN", "You cannot update this user.");
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
    }

    const updates = { ...req.body };
    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(updates.password, 12);
      delete updates.password;
    }

    await user.update(updates);
    return res.status(200).json({ user: serializeUser(user) });
  } catch (error) {
    return next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    if (req.user.role !== "admin" && req.user.id !== Number(req.params.id)) {
      throw new HttpError(403, "FORBIDDEN", "You cannot delete this user.");
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      throw new HttpError(404, "USER_NOT_FOUND", "User not found.");
    }

    await user.destroy();
    return res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getUsers, getUserById, updateUser, deleteUser };
