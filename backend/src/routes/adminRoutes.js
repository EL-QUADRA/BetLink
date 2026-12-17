const express = require("express");
const adminController = require("../controllers/adminController");
const validate = require("../middleware/validate");
const { requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(requireAdmin);

router.get("/overview", adminController.overview);
router.get("/users", adminController.users);
router.get("/listings", adminController.listings);
router.get("/contacts", adminController.contacts);

router.patch(
  "/listings/:id/status",
  adminController.setStatusValidators,
  validate,
  adminController.setStatus
);

router.patch(
  "/listings/:id/featured",
  adminController.setFeaturedValidators,
  validate,
  adminController.setFeatured
);

router.delete(
  "/listings/:id",
  adminController.deleteListingValidators,
  validate,
  adminController.deleteListing
);

router.patch(
  "/users/:id/active",
  adminController.setUserActiveValidators,
  validate,
  adminController.setUserActive
);

module.exports = router;
