const { body, param } = require("express-validator");
const messageService = require("../services/messageService");
const asyncHandler = require("../utils/asyncHandler");

const startValidators = [
  body("otherUserId").isInt({ min: 1 }).withMessage("otherUserId is required"),
  body("text").trim().notEmpty().withMessage("Message text is required"),
  body("propertyId").optional({ nullable: true }).isInt({ min: 1 })
];

const appendValidators = [
  param("id").isInt({ min: 1 }),
  body("text").trim().notEmpty().withMessage("Message text is required")
];

const list = asyncHandler(async (req, res) => {
  const items = await messageService.listConversations(req.user.id);
  res.json({ success: true, data: { items } });
});

const getOne = asyncHandler(async (req, res) => {
  const conversation = await messageService.getConversationForUser(
    Number(req.params.id),
    req.user.id
  );
  res.json({ success: true, data: { conversation } });
});

const start = asyncHandler(async (req, res) => {
  const result = await messageService.startOrContinue(req.user.id, {
    otherUserId: Number(req.body.otherUserId),
    propertyId: req.body.propertyId ? Number(req.body.propertyId) : null,
    text: req.body.text
  });
  res.status(201).json({
    success: true,
    message: "Message sent",
    data: {
      conversation: result.conversation,
      message: result.message
    }
  });
});

const append = asyncHandler(async (req, res) => {
  const result = await messageService.appendMessage(
    Number(req.params.id),
    req.user.id,
    req.body.text
  );
  res.json({
    success: true,
    message: "Message sent",
    data: {
      conversation: result.conversation,
      message: result.message
    }
  });
});

const markRead = asyncHandler(async (req, res) => {
  const conversation = await messageService.markConversationRead(
    Number(req.params.id),
    req.user.id
  );
  res.json({
    success: true,
    message: "Conversation marked as read",
    data: { conversation }
  });
});

module.exports = {
  startValidators,
  appendValidators,
  list,
  getOne,
  start,
  append,
  markRead
};
