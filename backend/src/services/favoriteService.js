const { query } = require("../config/db");
const ApiError = require("../utils/ApiError");
const propertyService = require("./propertyService");

async function listFavorites(userId) {
  const rows = await query(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email, u.phone AS owner_phone
     FROM favorites f
     INNER JOIN properties p ON p.id = f.property_id
     INNER JOIN users u ON u.id = p.owner_id
     WHERE f.user_id = :userId
     ORDER BY f.created_at DESC`,
    { userId }
  );

  // Reuse hydrate by going through getPropertyById for consistency
  const items = [];
  for (const row of rows) {
    const item = await propertyService.getPropertyById(row.id);
    if (item) items.push(item);
  }
  return items;
}

async function addFavorite(userId, propertyId) {
  const property = await propertyService.getPropertyById(propertyId);
  if (!property) throw new ApiError(404, "Property not found");

  await query(
    `INSERT IGNORE INTO favorites (user_id, property_id)
     VALUES (:userId, :propertyId)`,
    { userId, propertyId }
  );
  return property;
}

async function removeFavorite(userId, propertyId) {
  await query(
    "DELETE FROM favorites WHERE user_id = :userId AND property_id = :propertyId",
    { userId, propertyId }
  );
  return true;
}

async function getFavoriteIds(userId) {
  const rows = await query(
    "SELECT property_id FROM favorites WHERE user_id = :userId",
    { userId }
  );
  return rows.map((row) => row.property_id);
}

module.exports = {
  listFavorites,
  addFavorite,
  removeFavorite,
  getFavoriteIds
};
