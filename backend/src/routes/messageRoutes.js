const express = require("express");
const messageController = require("../controllers/messageController");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", messageController.list);
router.get("/:id", messageController.getOne);
router.post(
  "/",
  messageController.startValidators,
  validate,
  messageController.start
);
router.post(
  "/:id/messages",
  messageController.appendValidators,
  validate,
  messageController.append
);
router.post("/:id/read", messageController.markRead);

module.exports = router;
