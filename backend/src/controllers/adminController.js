const { body, param } = require("express-validator");
const adminService = require("../services/adminService");
const propertyService = require("../services/propertyService");
const contactService = require("../services/contactService");
const asyncHandler = require("../utils/asyncHandler");
const publicUser = require("../utils/publicUser");
const ApiError = require("../utils/ApiError");

const overview = asyncHandler(async (req, res) => {
  const data = await adminService.getOverview();
  res.json({ success: true, data });
});

const users = asyncHandler(async (req, res) => {
  const items = await adminService.listUsers();
  res.json({ success: true, data: { items } });
});

const listings = asyncHandler(async (req, res) => {
  const items = await adminService.listAllProperties();
  res.json({ success: true, data: { items } });
});

const contacts = asyncHandler(async (req, res) => {
  const items = await contactService.listContactMessages();
  res.json({ success: true, data: { items } });
});

const setStatusValidators = [
  param("id").isInt({ min: 1 }),
  body("status").isIn(["active", "hidden", "rented"]).withMessage("Invalid status")
];

const setStatus = asyncHandler(async (req, res) => {
  const property = await propertyService.setPropertyStatus(
    Number(req.params.id),
    req.body.status
  );
  res.json({
    success: true,
    message: "Listing status updated",
    data: { property }
  });
});

function parseBoolean(value, fieldName) {
  if (value === true || value === 1 || value === "1" || value === "true") return true;
  if (value === false || value === 0 || value === "0" || value === "false") return false;
  throw new ApiError(400, `${fieldName} must be true or false`);
}

const setFeaturedValidators = [
  param("id").isInt({ min: 1 }),
  body("featured").exists().withMessage("featured is required")
];

const setFeatured = asyncHandler(async (req, res) => {
  const featured = parseBoolean(req.body.featured, "featured");
  const property = await propertyService.setPropertyFeatured(
    Number(req.params.id),
    featured
  );
  res.json({
    success: true,
    message: property.featured ? "Listing featured" : "Listing unfeatured",
    data: { property }
  });
});

const deleteListingValidators = [param("id").isInt({ min: 1 })];

const deleteListing = asyncHandler(async (req, res) => {
  await propertyService.deleteProperty(
    Number(req.params.id),
    req.user.id,
    true
  );
  res.json({
    success: true,
    message: "Listing permanently deleted"
  });
});

const setUserActiveValidators = [
  param("id").isInt({ min: 1 }),
  body("isActive").exists().withMessage("isActive is required")
];

const setUserActive = asyncHandler(async (req, res) => {
  const isActive = parseBoolean(req.body.isActive, "isActive");
  const row = await adminService.setUserActive(
    req.user.id,
    Number(req.params.id),
    isActive
  );
  res.json({
    success: true,
    message: row.is_active ? "User reactivated" : "User deactivated",
    data: { user: publicUser(row) }
  });
});

module.exports = {
  overview,
  users,
  listings,
  contacts,
  setStatusValidators,
  setStatus,
  setFeaturedValidators,
  setFeatured,
  deleteListingValidators,
  deleteListing,
  setUserActiveValidators,
  setUserActive
};
