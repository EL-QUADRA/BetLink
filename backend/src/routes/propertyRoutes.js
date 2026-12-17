const express = require("express");
const propertyController = require("../controllers/propertyController");
const uploadController = require("../controllers/uploadController");
const uploadService = require("../services/uploadService");
const validate = require("../middleware/validate");
const { optionalAuth, requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", optionalAuth, propertyController.list);
router.get("/featured", optionalAuth, propertyController.featured);
router.get("/mine", requireAuth, propertyController.mine);
router.get(
  "/:id",
  propertyController.idParam,
  validate,
  optionalAuth,
  propertyController.getOne
);

router.post(
  "/",
  requireAuth,
  propertyController.propertyValidators,
  validate,
  propertyController.create
);

router.post(
  "/:id/images",
  requireAuth,
  propertyController.idParam,
  validate,
  uploadService.upload.array("photos", 6),
  uploadController.uploadImages
);

router.put(
  "/:id",
  requireAuth,
  propertyController.idParam,
  propertyController.propertyValidators,
  validate,
  propertyController.update
);

router.delete(
  "/:id",
  requireAuth,
  propertyController.idParam,
  validate,
  propertyController.remove
);

module.exports = router;
