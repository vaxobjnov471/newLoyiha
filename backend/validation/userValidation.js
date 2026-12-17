const Joi = require("joi");

const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  email: Joi.string().trim().lowercase().email().max(255),
  phone: Joi.string()
    .trim()
    .pattern(/^\+998 \d{2} \d{3} \d{2} \d{2}$/)
    .max(32)
    .allow(null),
  password: Joi.string().min(6).max(72),
}).min(1);

const idSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = { updateUserSchema, idSchema };
