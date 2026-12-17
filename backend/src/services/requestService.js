const { query } = require("../config/db");
const ApiError = require("../utils/ApiError");
const propertyService = require("./propertyService");

function mapRequest(row) {
  return {
    id: row.id,
    propertyId: row.property_id,
    propertyTitle: row.property_title,
    renterId: row.renter_id,
    renterName: row.renter_name,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function createRequest(renterId, { propertyId, message }) {
  const property = await propertyService.getPropertyById(propertyId);
  if (!property) throw new ApiError(404, "Property not found");
  if (property.ownerId === renterId) {
    throw new ApiError(400, "You cannot request to rent your own property");
  }
  if (property.status !== "active") {
    throw new ApiError(400, "This property is not available for rental requests");
  }

  const result = await query(
    `INSERT INTO rental_requests (property_id, renter_id, owner_id, message, status)
     VALUES (:propertyId, :renterId, :ownerId, :message, 'pending')`,
    {
      propertyId,
      renterId,
      ownerId: property.ownerId,
      message: String(message).trim()
    }
  );

  return getById(result.insertId);
}

async function getById(id) {
  const rows = await query(
    `SELECT r.*,
            p.title AS property_title,
            ren.name AS renter_name,
            own.name AS owner_name
     FROM rental_requests r
     INNER JOIN properties p ON p.id = r.property_id
     INNER JOIN users ren ON ren.id = r.renter_id
     INNER JOIN users own ON own.id = r.owner_id
     WHERE r.id = :id
     LIMIT 1`,
    { id }
  );
  return rows.length ? mapRequest(rows[0]) : null;
}

async function listForUser(userId) {
  const rows = await query(
    `SELECT r.*,
            p.title AS property_title,
            ren.name AS renter_name,
            own.name AS owner_name
     FROM rental_requests r
     INNER JOIN properties p ON p.id = r.property_id
     INNER JOIN users ren ON ren.id = r.renter_id
     INNER JOIN users own ON own.id = r.owner_id
     WHERE r.renter_id = :userId OR r.owner_id = :userId
     ORDER BY r.created_at DESC`,
    { userId }
  );
  return rows.map(mapRequest);
}

async function updateStatus(requestId, actorId, status) {
  const request = await getById(requestId);
  if (!request) throw new ApiError(404, "Rental request not found");
  if (request.ownerId !== actorId) {
    throw new ApiError(403, "Only the listing owner can update this request");
  }
  if (!["pending", "accepted", "declined"].includes(status)) {
    throw new ApiError(400, "Invalid request status");
  }

  await query(
    "UPDATE rental_requests SET status = :status WHERE id = :id",
    { id: requestId, status }
  );
  return getById(requestId);
}

module.exports = {
  createRequest,
  listForUser,
  updateStatus,
  getById
};
