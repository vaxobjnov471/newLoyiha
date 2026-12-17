const HttpError = require("../utils/httpError");

function validate(schema, source = "body") {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return next(
        new HttpError(400, "VALIDATION_ERROR", "Invalid request data.", {
          fields: error.details.map((detail) => ({
            field: detail.path.join("."),
            message: detail.message,
          })),
        })
      );
    }

    req[source] = value;
    next();
  };
}

module.exports = { validate };
