const { body, param } = require("express-validator");
const requestService = require("../services/requestService");
const asyncHandler = require("../utils/asyncHandler");

const createValidators = [
  body("propertyId").isInt({ min: 1 }).withMessage("propertyId is required"),
  body("message").trim().notEmpty().withMessage("Message is required")
];

const statusValidators = [
  param("id").isInt({ min: 1 }),
  body("status")
    .isIn(["pending", "accepted", "declined"])
    .withMessage("Invalid status")
];

const create = asyncHandler(async (req, res) => {
  const request = await requestService.createRequest(req.user.id, {
    propertyId: Number(req.body.propertyId),
    message: req.body.message
  });
  res.status(201).json({
    success: true,
    message: "Rental request submitted",
    data: { request }
  });
});

const list = asyncHandler(async (req, res) => {
  const items = await requestService.listForUser(req.user.id);
  res.json({ success: true, data: { items } });
});

const updateStatus = asyncHandler(async (req, res) => {
  const request = await requestService.updateStatus(
    Number(req.params.id),
    req.user.id,
    req.body.status
  );
  res.json({
    success: true,
    message: "Request status updated",
    data: { request }
  });
});

module.exports = {
  createValidators,
  statusValidators,
  create,
  list,
  updateStatus
};
