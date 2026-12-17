const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(
      new ApiError(400, "Validation failed", errors.array().map((item) => ({
        field: item.path,
        message: item.msg
      })))
    );
  }
  return next();
}

module.exports = validate;
