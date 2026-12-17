const multer = require("multer");
const { v2: cloudinary } = require("cloudinary");
const env = require("../config/env");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/db");
const propertyService = require("./propertyService");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 6
  },
  fileFilter(req, file, cb) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.mimetype)) {
      cb(new ApiError(400, "Only JPEG, PNG, and WebP images are allowed"));
      return;
    }
    cb(null, true);
  }
});

function ensureCloudinaryConfigured() {
  if (!env.cloudinary.enabled) {
    throw new ApiError(
      503,
      "Image uploads are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret
  });
}

function uploadBuffer(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function uploadPropertyImages(propertyId, ownerId, isAdmin, files) {
  ensureCloudinaryConfigured();
  const property = await propertyService.getPropertyById(propertyId);
  if (!property) throw new ApiError(404, "Property not found");
  if (!isAdmin && Number(property.ownerId) !== Number(ownerId)) {
    throw new ApiError(403, "You can only upload images for your own listings");
  }
  if (!files || !files.length) {
    throw new ApiError(400, "No images uploaded");
  }

  const urls = [];
  for (const file of files) {
    const result = await uploadBuffer(
      file.buffer,
      `${env.cloudinary.folder}/properties/${propertyId}`
    );
    urls.push(result.secure_url);
  }

  const maxOrderRows = await query(
    "SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM property_images WHERE property_id = :id",
    { id: propertyId }
  );
  let sortOrder = Number(maxOrderRows[0].max_order) + 1;

  for (const url of urls) {
    await query(
      `INSERT INTO property_images (property_id, image_path, sort_order)
       VALUES (:propertyId, :imagePath, :sortOrder)`,
      { propertyId, imagePath: url, sortOrder }
    );
    sortOrder += 1;
  }

  return propertyService.getPropertyById(propertyId);
}

module.exports = {
  upload,
  uploadPropertyImages,
  isConfigured: () => env.cloudinary.enabled
};
