const express = require("express");
const authController = require("../controllers/authController");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/register",
  authController.registerValidators,
  validate,
  authController.register
);

router.post(
  "/login",
  authController.loginValidators,
  validate,
  authController.login
);

router.get("/me", requireAuth, authController.me);
router.post("/logout", requireAuth, authController.logout);

module.exports = router;
