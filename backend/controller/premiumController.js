const { Op } = require("sequelize");
const { Premium, User, sequelize } = require("../models");
const { plans, getPlan } = require("../services/premiumPlans");
const paymentProvider = require("../services/paymentProvider");
const { serializeUser } = require("../utils/userSerializer");
const HttpError = require("../utils/httpError");

function serializeSubscription(subscription) {
  if (!subscription) return null;
  const value = subscription.toJSON();
  value.id = String(value.id);
  value.userId = String(value.userId);
  return value;
}

async function expireSubscriptions(userId) {
  const expired = await Premium.findAll({
    where: {
      userId,
      status: "active",
      endsAt: { [Op.lte]: new Date() },
    },
  });

  if (expired.length > 0) {
    await Premium.update(
      { status: "expired" },
      {
        where: {
          id: { [Op.in]: expired.map((item) => item.id) },
        },
      }
    );
  }

  const active = await Premium.findOne({
    where: {
      userId,
      status: "active",
      endsAt: { [Op.gt]: new Date() },
    },
    order: [["endsAt", "DESC"]],
  });

  if (!active) {
    await User.update({ plan: "free" }, { where: { id: userId } });
  }

  return active;
}

async function getPlans(req, res, next) {
  try {
    return res.status(200).json({ plans });
  } catch (error) {
    return next(error);
  }
}

async function getMyPremium(req, res, next) {
  try {
    const subscription = await expireSubscriptions(req.user.id);
    const user = await User.findByPk(req.user.id);

    return res.status(200).json({
      subscription: serializeSubscription(subscription),
      user: serializeUser(user),
    });
  } catch (error) {
    return next(error);
  }
}

async function subscribe(req, res, next) {
  const transaction = await sequelize.transaction();
  try {
    const plan = getPlan(req.body.planId);
    if (!plan) {
      throw new HttpError(404, "PLAN_NOT_FOUND", "Premium plan not found.");
    }

    if (plan.priceUsd > 0) {
      await paymentProvider.createPayment({
        amount: plan.priceUsd,
        currency: "USD",
        planId: plan.id,
        customer: {
          userId: req.user.id,
          phone: req.body.phone,
        },
      });
    }

    const startsAt = new Date();
    const endsAt = new Date(startsAt);
    endsAt.setUTCDate(endsAt.getUTCDate() + plan.durationDays);

    await Premium.update(
      { status: "cancelled" },
      {
        where: {
          userId: req.user.id,
          status: "active",
        },
        transaction,
      }
    );

    let subscription = null;
    if (plan.priceUsd > 0) {
      subscription = await Premium.create(
        {
          userId: req.user.id,
          planId: plan.id,
          status: "active",
          startsAt,
          endsAt,
          provider: "pending",
          price: plan.priceUsd,
        },
        { transaction }
      );
    }

    await req.user.update({ plan: plan.id }, { transaction });
    await transaction.commit();

    return res.status(201).json({
      subscription:
        serializeSubscription(subscription) ||
        {
          planId: plan.id,
          status: "active",
          startsAt,
          endsAt: null,
          provider: "none",
        },
      user: serializeUser(req.user),
      message:
        plan.priceUsd === 0
          ? "Free plan activated."
          : "Subscription activated.",
    });
  } catch (error) {
    await transaction.rollback();
    return next(error);
  }
}

module.exports = { getPlans, getMyPremium, subscribe };
