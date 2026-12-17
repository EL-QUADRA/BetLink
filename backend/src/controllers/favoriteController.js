const { param } = require("express-validator");
const favoriteService = require("../services/favoriteService");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const items = await favoriteService.listFavorites(req.user.id);
  const ids = await favoriteService.getFavoriteIds(req.user.id);
  res.json({ success: true, data: { items, ids } });
});

const add = asyncHandler(async (req, res) => {
  const property = await favoriteService.addFavorite(
    req.user.id,
    Number(req.params.propertyId)
  );
  res.status(201).json({
    success: true,
    message: "Added to favorites",
    data: { property }
  });
});

const remove = asyncHandler(async (req, res) => {
  await favoriteService.removeFavorite(req.user.id, Number(req.params.propertyId));
  res.json({ success: true, message: "Removed from favorites" });
});

module.exports = {
  list,
  add,
  remove,
  propertyIdParam: [
    param("propertyId").isInt({ min: 1 }).withMessage("Invalid property id")
  ]
};
