const { UniqueConstraintError, ValidationError } = require("sequelize");
const multer = require("multer");
const HttpError = require("../utils/httpError");

function notFoundHandler(req, res) {
  res.status(404).json({
    error: "NOT_FOUND",
    message: "API endpoint not found.",
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof HttpError) {
    return res.status(error.status).json({
      error: error.code,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
  }

  if (error instanceof UniqueConstraintError) {
    return res.status(409).json({
      error: "DUPLICATE_VALUE",
      message: "A record with this value already exists.",
    });
  }

  if (error instanceof ValidationError) {
    return res.status(400).json({
      error: "VALIDATION_ERROR",
      message: "Invalid data.",
      details: error.errors.map((item) => ({
        field: item.path,
        message: item.message,
      })),
    });
  }

  if (error instanceof multer.MulterError) {
    return res.status(400).json({
      error: "UPLOAD_ERROR",
      message: error.message,
    });
  }

  console.error("Unhandled API error:", error);
  return res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    message: "An unexpected error occurred.",
  });
}

module.exports = { notFoundHandler, errorHandler };
