const express = require("express");
const profileController = require("../controllers/profileController");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", profileController.getProfile);
router.put(
  "/",
  profileController.updateValidators,
  validate,
  profileController.updateProfile
);

module.exports = router;
