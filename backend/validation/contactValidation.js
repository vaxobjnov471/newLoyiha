const Joi = require("joi");

const contactSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().lowercase().email().max(255).required(),
  subject: Joi.string().trim().min(3).max(150).required(),
  message: Joi.string().trim().min(10).max(2000).required(),
});

module.exports = { contactSchema };
