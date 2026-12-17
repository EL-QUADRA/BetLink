const { pool, query } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { mapProperty } = require("./propertyMapper");
const { canViewProperty } = require("../utils/propertyAccess");

async function getImages(propertyIds) {
  if (!propertyIds.length) return {};
  const placeholders = propertyIds.map((_, i) => `:id${i}`).join(", ");
  const params = {};
  propertyIds.forEach((id, i) => {
    params[`id${i}`] = id;
  });

  const rows = await query(
    `SELECT property_id, image_path, sort_order
     FROM property_images
     WHERE property_id IN (${placeholders})
     ORDER BY sort_order ASC, id ASC`,
    params
  );

  const map = {};
  rows.forEach((row) => {
    if (!map[row.property_id]) map[row.property_id] = [];
    map[row.property_id].push(row.image_path);
  });
  return map;
}

async function getAmenities(propertyIds) {
  if (!propertyIds.length) return {};
  const placeholders = propertyIds.map((_, i) => `:id${i}`).join(", ");
  const params = {};
  propertyIds.forEach((id, i) => {
    params[`id${i}`] = id;
  });

  const rows = await query(
    `SELECT property_id, amenity
     FROM property_amenities
     WHERE property_id IN (${placeholders})
     ORDER BY amenity ASC`,
    params
  );

  const map = {};
  rows.forEach((row) => {
    if (!map[row.property_id]) map[row.property_id] = [];
    map[row.property_id].push(row.amenity);
  });
  return map;
}

async function hydrate(rows) {
  const ids = rows.map((row) => row.id);
  const [images, amenities] = await Promise.all([
    getImages(ids),
    getAmenities(ids)
  ]);

  return rows.map((row) =>
    mapProperty(row, {
      images: images[row.id] || [],
      amenities: amenities[row.id] || []
    })
  );
}

async function listProperties(filters, viewer) {
  const where = ["p.status = 'active'"];
  const params = {};

  if (viewer && viewer.id && !filters.includeOwn) {
    where.push("p.owner_id <> :viewerId");
    params.viewerId = viewer.id;
  }

  if (filters.city) {
    where.push("p.city = :city");
    params.city = filters.city;
  }

  if (filters.type) {
    const types = Array.isArray(filters.type) ? filters.type : String(filters.type).split(",");
    const clean = types.map((t) => String(t).trim()).filter(Boolean);
    if (clean.length) {
      const parts = clean.map((value, index) => {
        params[`type${index}`] = value;
        return `:type${index}`;
      });
      where.push(`p.property_type IN (${parts.join(", ")})`);
    }
  }

  if (filters.minRent !== undefined && filters.minRent !== "") {
    where.push("p.rent_etb >= :minRent");
    params.minRent = Number(filters.minRent);
  }

  if (filters.maxRent !== undefined && filters.maxRent !== "") {
    where.push("p.rent_etb <= :maxRent");
    params.maxRent = Number(filters.maxRent);
  }

  if (filters.q) {
    where.push("(p.title LIKE :q OR p.location_label LIKE :q OR p.city LIKE :q)");
    params.q = `%${filters.q}%`;
  }

  let orderBy = "p.created_at DESC";
  if (filters.sort === "oldest") orderBy = "p.created_at ASC";
  if (filters.sort === "price-low") orderBy = "p.rent_etb ASC";
  if (filters.sort === "price-high") orderBy = "p.rent_etb DESC";

  const page = Math.max(1, Number(filters.page || 1));
  const limit = Math.min(50, Math.max(1, Number(filters.limit || 8)));
  const offset = (page - 1) * limit;

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const countRows = await query(
    `SELECT COUNT(*) AS total FROM properties p ${whereSql}`,
    params
  );

  const rows = await query(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email, u.phone AS owner_phone
     FROM properties p
     INNER JOIN users u ON u.id = p.owner_id
     ${whereSql}
     ORDER BY ${orderBy}
     LIMIT ${limit} OFFSET ${offset}`,
    params
  );

  const items = await hydrate(rows);
  return {
    items,
    pagination: {
      page,
      limit,
      total: Number(countRows[0].total),
      totalPages: Math.max(1, Math.ceil(Number(countRows[0].total) / limit))
    }
  };
}

async function getPropertyById(id) {
  const rows = await query(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email, u.phone AS owner_phone
     FROM properties p
     INNER JOIN users u ON u.id = p.owner_id
     WHERE p.id = :id
     LIMIT 1`,
    { id }
  );
  if (!rows.length) return null;
  const [item] = await hydrate(rows);
  return item;
}

/**
 * Public/detail access with hidden-listing enforcement.
 * Returns null (404) for viewers who are not allowed to see a hidden listing.
 */
async function getPropertyForViewer(id, viewer) {
  const property = await getPropertyById(id);
  if (!property) return null;
  if (!canViewProperty(property, viewer)) return null;
  return property;
}

async function getMyProperties(ownerId) {
  const rows = await query(
    `SELECT p.*, u.name AS owner_name, u.email AS owner_email, u.phone AS owner_phone
     FROM properties p
     INNER JOIN users u ON u.id = p.owner_id
     WHERE p.owner_id = :ownerId
     ORDER BY p.created_at DESC`,
    { ownerId }
  );
  return hydrate(rows);
}

async function replaceAmenities(connection, propertyId, amenities) {
  await connection.execute(
    "DELETE FROM property_amenities WHERE property_id = ?",
    [propertyId]
  );
  const list = Array.isArray(amenities) ? amenities : [];
  for (const amenity of list) {
    const value = String(amenity || "").trim();
    if (!value) continue;
    await connection.execute(
      "INSERT INTO property_amenities (property_id, amenity) VALUES (?, ?)",
      [propertyId, value]
    );
  }
}

async function replaceImages(connection, propertyId, images) {
  await connection.execute(
    "DELETE FROM property_images WHERE property_id = ?",
    [propertyId]
  );
  const list = Array.isArray(images) && images.length ? images : ["living-room.jpg"];
  for (let i = 0; i < list.length; i += 1) {
    await connection.execute(
      "INSERT INTO property_images (property_id, image_path, sort_order) VALUES (?, ?, ?)",
      [propertyId, String(list[i]), i]
    );
  }
}

async function createProperty(ownerId, data) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      `INSERT INTO properties
        (owner_id, title, location_label, city, rent_etb, property_type, bedrooms, bathrooms, area_sqm, description, status, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        ownerId,
        data.title,
        data.location,
        data.city,
        data.rent,
        data.type,
        data.bedrooms,
        data.bathrooms,
        data.area,
        data.description,
        data.status || "active"
      ]
    );

    const propertyId = result.insertId;
    await replaceImages(connection, propertyId, data.images);
    await replaceAmenities(connection, propertyId, data.amenities);
    await connection.commit();
    return getPropertyById(propertyId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function updateProperty(propertyId, ownerId, data, isAdmin) {
  const existing = await getPropertyById(propertyId);
  if (!existing) throw new ApiError(404, "Property not found");
  if (!isAdmin && existing.ownerId !== ownerId) {
    throw new ApiError(403, "You can only edit your own listings");
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(
      `UPDATE properties
       SET title = ?, location_label = ?, city = ?, rent_etb = ?, property_type = ?,
           bedrooms = ?, bathrooms = ?, area_sqm = ?, description = ?, status = ?
       WHERE id = ?`,
      [
        data.title,
        data.location,
        data.city,
        data.rent,
        data.type,
        data.bedrooms,
        data.bathrooms,
        data.area,
        data.description,
        data.status || existing.status,
        propertyId
      ]
    );
    await replaceImages(connection, propertyId, data.images);
    await replaceAmenities(connection, propertyId, data.amenities);
    await connection.commit();
    return getPropertyById(propertyId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function deleteProperty(propertyId, ownerId, isAdmin) {
  const existing = await getPropertyById(propertyId);
  if (!existing) throw new ApiError(404, "Property not found");
  if (!isAdmin && existing.ownerId !== ownerId) {
    throw new ApiError(403, "You can only delete your own listings");
  }
  await query("DELETE FROM properties WHERE id = :id", { id: propertyId });
  return true;
}

async function setPropertyStatus(propertyId, status) {
  const existing = await getPropertyById(propertyId);
  if (!existing) throw new ApiError(404, "Property not found");
  await query("UPDATE properties SET status = :status WHERE id = :id", {
    id: propertyId,
    status
  });
  return getPropertyById(propertyId);
}

async function setPropertyFeatured(propertyId, featured) {
  const existing = await getPropertyById(propertyId);
  if (!existing) throw new ApiError(404, "Property not found");
  await query("UPDATE properties SET is_featured = :featured WHERE id = :id", {
    id: propertyId,
    featured: featured ? 1 : 0
  });
  return getPropertyById(propertyId);
}

async function getFeatured(limit, viewer) {
  const result = await listProperties(
    { sort: "newest", limit: limit || 4, page: 1 },
    viewer
  );
  const featured = result.items.filter((item) => item.featured);
  return featured.length ? featured.slice(0, limit || 4) : result.items.slice(0, limit || 4);
}

module.exports = {
  listProperties,
  getPropertyById,
  getPropertyForViewer,
  getMyProperties,
  createProperty,
  updateProperty,
  deleteProperty,
  setPropertyStatus,
  setPropertyFeatured,
  getFeatured
};
