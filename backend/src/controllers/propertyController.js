const { body, param, query: queryValidator } = require("express-validator");
const propertyService = require("../services/propertyService");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");

const propertyValidators = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("location").trim().notEmpty().withMessage("Location is required"),
  body("city").trim().notEmpty().withMessage("City is required"),
  body("rent").isFloat({ min: 0 }).withMessage("Rent must be a non-negative number"),
  body("type")
    .isIn(["apartment", "house", "studio", "other"])
    .withMessage("Invalid property type"),
  body("bedrooms").isInt({ min: 0 }).withMessage("Bedrooms must be a non-negative integer"),
  body("bathrooms").isInt({ min: 0 }).withMessage("Bathrooms must be a non-negative integer"),
  body("area").isFloat({ min: 0 }).withMessage("Area must be a non-negative number"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("status")
    .optional()
    .isIn(["active", "rented", "hidden"])
    .withMessage("Invalid status"),
  body("images").optional().isArray(),
  body("amenities").optional().isArray()
];

const list = asyncHandler(async (req, res) => {
  const result = await propertyService.listProperties(req.query, req.user);
  res.json({ success: true, data: result });
});

const featured = asyncHandler(async (req, res) => {
  const items = await propertyService.getFeatured(Number(req.query.limit || 4), req.user);
  res.json({ success: true, data: { items } });
});

const getOne = asyncHandler(async (req, res) => {
  const item = await propertyService.getPropertyForViewer(req.params.id, req.user);
  if (!item) throw new ApiError(404, "Property not found");
  res.json({ success: true, data: { property: item } });
});

const mine = asyncHandler(async (req, res) => {
  const items = await propertyService.getMyProperties(req.user.id);
  res.json({ success: true, data: { items } });
});

const create = asyncHandler(async (req, res) => {
  const property = await propertyService.createProperty(req.user.id, {
    title: req.body.title,
    location: req.body.location,
    city: req.body.city,
    rent: Number(req.body.rent),
    type: req.body.type,
    bedrooms: Number(req.body.bedrooms),
    bathrooms: Number(req.body.bathrooms),
    area: Number(req.body.area),
    description: req.body.description,
    status: req.body.status || "active",
    images: req.body.images,
    amenities: req.body.amenities
  });
  res.status(201).json({
    success: true,
    message: "Property created",
    data: { property }
  });
});

const update = asyncHandler(async (req, res) => {
  const property = await propertyService.updateProperty(
    Number(req.params.id),
    req.user.id,
    {
      title: req.body.title,
      location: req.body.location,
      city: req.body.city,
      rent: Number(req.body.rent),
      type: req.body.type,
      bedrooms: Number(req.body.bedrooms),
      bathrooms: Number(req.body.bathrooms),
      area: Number(req.body.area),
      description: req.body.description,
      status: req.body.status,
      images: req.body.images,
      amenities: req.body.amenities
    },
    req.user.isAdmin
  );
  res.json({
    success: true,
    message: "Property updated",
    data: { property }
  });
});

const remove = asyncHandler(async (req, res) => {
  await propertyService.deleteProperty(
    Number(req.params.id),
    req.user.id,
    req.user.isAdmin
  );
  res.json({ success: true, message: "Property deleted" });
});

module.exports = {
  propertyValidators,
  list,
  featured,
  getOne,
  mine,
  create,
  update,
  remove,
  idParam: [param("id").isInt({ min: 1 }).withMessage("Invalid property id")]
};
