const { body } = require("express-validator");
const authService = require("../services/authService");
const favoriteService = require("../services/favoriteService");
const requestService = require("../services/requestService");
const propertyService = require("../services/propertyService");
const asyncHandler = require("../utils/asyncHandler");
const { signToken } = require("../utils/tokens");

const updateValidators = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("phone").optional({ nullable: true }).trim()
];

const getProfile = asyncHandler(async (req, res) => {
  const [favorites, requests, listings] = await Promise.all([
    favoriteService.getFavoriteIds(req.user.id),
    requestService.listForUser(req.user.id),
    propertyService.getMyProperties(req.user.id)
  ]);

  res.json({
    success: true,
    data: {
      user: req.user,
      stats: {
        favorites: favorites.length,
        rentalRequests: requests.length,
        listings: listings.length
      }
    }
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user.id, req.body);
  const token = signToken({
    id: user.id,
    email: user.email,
    is_admin: user.isAdmin
  });
  res.json({
    success: true,
    message: "Profile updated",
    data: { user, token }
  });
});

module.exports = {
  updateValidators,
  getProfile,
  updateProfile
};
