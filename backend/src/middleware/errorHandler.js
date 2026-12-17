const ApiError = require("../utils/ApiError");
const env = require("../config/env");

function notFound(req, res, next) {
  next(new ApiError(404, "Route not found"));
}

function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || "Internal server error";

  if (err && err.name === "MulterError") {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE"
      ? "Image file is too large (max 5MB)"
      : "Invalid upload";
  }

  const payload = {
    success: false,
    message: status >= 500 && env.nodeEnv === "production"
      ? "Internal server error"
      : message
  };

  if (err.details) {
    payload.details = err.details;
  }

  if (status >= 500 && env.nodeEnv !== "production") {
    payload.debug = err.stack;
  }

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json(payload);
}

module.exports = {
  notFound,
  errorHandler
};
