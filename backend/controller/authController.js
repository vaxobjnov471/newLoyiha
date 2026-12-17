const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { User, RevokedToken } = require("../models");
const { createAccessToken } = require("../utils/tokens");
const { serializeUser } = require("../utils/userSerializer");
const HttpError = require("../utils/httpError");

async function signup(req, res, next) {
  try {
    const normalizedEmail = req.body.email.trim().toLowerCase();
    const existing = await User.findOne({
      where: { email: normalizedEmail },
      attributes: ["id"],
    });

    if (existing) {
      throw new HttpError(409, "EMAIL_EXISTS", "This email is already registered.");
    }

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({
      name: req.body.name.trim(),
      email: normalizedEmail,
      phone: req.body.phone || null,
      passwordHash,
    });

    return res.status(201).json({
      user: serializeUser(user),
      token: createAccessToken(user),
    });
  } catch (error) {
    return next(error);
  }
}

async function signin(req, res, next) {
  try {
    const user = await User.scope("withPassword").findOne({
      where: { email: req.body.email.trim().toLowerCase() },
    });

    if (!user) {
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "Email or password is incorrect."
      );
    }

    const passwordMatches = await bcrypt.compare(
      req.body.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      throw new HttpError(
        401,
        "INVALID_CREDENTIALS",
        "Email or password is incorrect."
      );
    }

    return res.status(200).json({
      user: serializeUser(user),
      token: createAccessToken(user),
    });
  } catch (error) {
    return next(error);
  }
}

async function getMe(req, res, next) {
  try {
    return res.status(200).json({ user: serializeUser(req.user) });
  } catch (error) {
    return next(error);
  }
}

async function logout(req, res, next) {
  try {
    await RevokedToken.findOrCreate({
      where: { jti: req.auth.payload.jti },
      defaults: {
        jti: req.auth.payload.jti,
        userId: req.user.id,
        expiresAt: new Date(req.auth.payload.exp * 1000),
      },
    });

    return res.status(200).json({
      message: "Logged out successfully.",
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { signup, signin, getMe, logout };
