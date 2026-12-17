const Joi = require("joi");

const carSchema = Joi.object({
  brand: Joi.string().trim().min(2).max(60).required(),
  model: Joi.string().trim().min(1).max(80).required(),
  title: Joi.string().trim().min(2).max(255).optional(),
  year: Joi.number().integer().min(1886).max(2100).required(),
  price: Joi.number().positive().max(999999999999).required(),
  mileage: Joi.number().integer().min(0).max(100000000).default(0),
  fuel: Joi.string().trim().max(30).default("petrol"),
  transmission: Joi.string().trim().max(30).default("automatic"),
  bodyType: Joi.string().trim().max(30).default("sedan"),
  color: Joi.string().trim().max(50).default("white"),
  city: Joi.string().trim().min(2).max(100).required(),
  address: Joi.string().trim().max(255).allow("").optional(),
  landmark: Joi.string().trim().max(255).allow("").optional(),
  contactPhone: Joi.string().trim().max(32).allow("").optional(),
  contactName: Joi.string().trim().max(100).allow("").optional(),
  contactMethods: Joi.array().items(Joi.string().max(30)).max(10).default(["phone"]),
  negotiable: Joi.boolean().default(true),
  exchangePossible: Joi.boolean().default(false),
  descriptionUz: Joi.string().trim().min(10).max(1000).required(),
  descriptionEn: Joi.string().trim().min(10).max(1000).required(),
  images: Joi.array().items(Joi.string().uri()).min(1).max(10).required(),
});

const updateCarSchema = carSchema.fork(
  Object.keys(carSchema.describe().keys),
  (field) => field.optional()
).prefs({ noDefaults: true }).min(1);

const carIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

module.exports = { carSchema, updateCarSchema, carIdSchema };
