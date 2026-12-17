const express = require("express");
const contactController = require("../controllers/contactController");
const validate = require("../middleware/validate");

const router = express.Router();

router.post(
  "/",
  contactController.createValidators,
  validate,
  contactController.create
);

module.exports = router;
