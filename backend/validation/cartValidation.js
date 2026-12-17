const Joi = require("joi");

const cartItemSchema = Joi.object({
  carId: Joi.number().integer().positive().required(),
  quantity: Joi.number().integer().min(1).max(99).default(1),
});

const toggleCartSchema = Joi.object({
  carId: Joi.number().integer().positive().required(),
});

const updateCartSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(99).required(),
});

const cartIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const checkoutSchema = Joi.object({
  customerName: Joi.string().trim().min(2).max(100).required(),
  customerPhone: Joi.string()
    .trim()
    .pattern(/^\+998 \d{2} \d{3} \d{2} \d{2}$/)
    .required(),
  note: Joi.string().trim().max(500).allow("").optional(),
});

module.exports = {
  cartItemSchema,
  toggleCartSchema,
  updateCartSchema,
  cartIdSchema,
  checkoutSchema,
};
