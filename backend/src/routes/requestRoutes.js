const express = require("express");
const requestController = require("../controllers/requestController");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", requestController.list);
router.post(
  "/",
  requestController.createValidators,
  validate,
  requestController.create
);
router.patch(
  "/:id/status",
  requestController.statusValidators,
  validate,
  requestController.updateStatus
);

module.exports = router;
