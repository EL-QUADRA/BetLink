const { body } = require("express-validator");
const contactService = require("../services/contactService");
const asyncHandler = require("../utils/asyncHandler");

const createValidators = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("subject").trim().notEmpty().withMessage("Subject is required"),
  body("message").trim().notEmpty().withMessage("Message is required")
];

const create = asyncHandler(async (req, res) => {
  const item = await contactService.createContactMessage(req.body);
  res.status(201).json({
    success: true,
    message: "Your message was saved. The BetLink team can review it in the database.",
    data: { contact: item }
  });
});

module.exports = {
  createValidators,
  create
};
