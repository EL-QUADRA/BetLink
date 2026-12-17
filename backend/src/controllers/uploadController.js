const asyncHandler = require("../utils/asyncHandler");
const uploadService = require("../services/uploadService");

const uploadImages = asyncHandler(async (req, res) => {
  const property = await uploadService.uploadPropertyImages(
    Number(req.params.id),
    req.user.id,
    !!req.user.isAdmin,
    req.files || []
  );
  res.status(201).json({
    success: true,
    message: "Images uploaded",
    data: { property }
  });
});

module.exports = {
  uploadImages
};
