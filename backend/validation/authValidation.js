const Joi = require("joi");

const signupSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().lowercase().email().max(255).required(),
  phone: Joi.string()
    .trim()
    .pattern(/^\+998 \d{2} \d{3} \d{2} \d{2}$/)
    .max(32)
    .optional(),
  password: Joi.string().min(6).max(72).required(),
});

const signinSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().max(255).required(),
  password: Joi.string().min(6).max(72).required(),
});

module.exports = { signupSchema, signinSchema };
