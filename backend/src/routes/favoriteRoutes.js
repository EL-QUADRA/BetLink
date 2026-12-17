const express = require("express");
const favoriteController = require("../controllers/favoriteController");
const validate = require("../middleware/validate");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", favoriteController.list);
router.post(
  "/:propertyId",
  favoriteController.propertyIdParam,
  validate,
  favoriteController.add
);
router.delete(
  "/:propertyId",
  favoriteController.propertyIdParam,
  validate,
  favoriteController.remove
);

module.exports = router;
