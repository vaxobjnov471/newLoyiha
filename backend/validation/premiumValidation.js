const Joi = require("joi");

const subscribeSchema = Joi.object({
  planId: Joi.string().valid("free", "dealer", "business").required(),
  phone: Joi.string()
    .trim()
    .pattern(/^\+998 \d{2} \d{3} \d{2} \d{2}$/)
    .required(),
  cardNumber: Joi.string()
    .pattern(/^[0-9 ]{16,23}$/)
    .when("planId", {
      is: Joi.valid("dealer", "business"),
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
  cardExpiry: Joi.string()
    .pattern(/^\d{2}\/\d{2}$/)
    .when("planId", {
      is: Joi.valid("dealer", "business"),
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
  cardHolder: Joi.string().trim().min(2).max(100).optional(),
});

module.exports = { subscribeSchema };
