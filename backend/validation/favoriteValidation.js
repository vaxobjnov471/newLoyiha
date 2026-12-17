const Joi = require("joi");

const favoriteSchema = Joi.object({
  carId: Joi.number().integer().positive().required(),
});

const favoriteIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = { favoriteSchema, favoriteIdSchema };
