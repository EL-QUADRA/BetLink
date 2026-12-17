const { query } = require("../config/db");
const ApiError = require("../utils/ApiError");
const propertyService = require("./propertyService");
const {
  assertNotSelfDeactivation,
  assertNotSelfAdminRemoval
} = require("../utils/adminGuards");

async function getOverview() {
  const [users, properties, requests, contacts] = await Promise.all([
    query("SELECT COUNT(*) AS total FROM users"),
    query("SELECT COUNT(*) AS total FROM properties"),
    query("SELECT COUNT(*) AS total FROM rental_requests"),
    query("SELECT COUNT(*) AS total FROM contact_messages")
  ]);

  const statusRows = await query(
    `SELECT status, COUNT(*) AS total
     FROM properties
     GROUP BY status`
  );

  const byStatus = {};
  statusRows.forEach((row) => {
    byStatus[row.status] = Number(row.total);
  });

  const featuredRows = await query(
    "SELECT COUNT(*) AS total FROM properties WHERE is_featured = 1"
  );

  return {
    users: Number(users[0].total),
    listings: Number(properties[0].total),
    rentalRequests: Number(requests[0].total),
    contactMessages: Number(contacts[0].total),
    activeListings: byStatus.active || 0,
    hiddenListings: byStatus.hidden || 0,
    rentedListings: byStatus.rented || 0,
    featuredListings: Number(featuredRows[0].total)
  };
}

async function listUsers() {
  const rows = await query(
    `SELECT u.id, u.name, u.email, u.phone, u.is_admin, u.is_active, u.created_at,
            (SELECT COUNT(*) FROM properties p WHERE p.owner_id = u.id) AS listings
     FROM users u
     ORDER BY u.created_at DESC`
  );

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || "",
    isAdmin: !!row.is_admin,
    isActive: !!row.is_active,
    listings: Number(row.listings),
    createdAt: row.created_at
  }));
}

async function listAllProperties() {
  const rows = await query(
    `SELECT p.id
     FROM properties p
     ORDER BY p.created_at DESC`
  );

  const items = [];
  for (const row of rows) {
    const item = await propertyService.getPropertyById(row.id);
    if (item) items.push(item);
  }
  return items;
}

async function getUserRow(userId) {
  const rows = await query(
    `SELECT id, name, email, phone, is_admin, is_active, created_at
     FROM users
     WHERE id = :id
     LIMIT 1`,
    { id: userId }
  );
  return rows[0] || null;
}

async function setUserActive(actorId, targetUserId, isActive) {
  assertNotSelfDeactivation(actorId, targetUserId, isActive);

  const target = await getUserRow(targetUserId);
  if (!target) throw new ApiError(404, "User not found");

  await query("UPDATE users SET is_active = :isActive WHERE id = :id", {
    id: targetUserId,
    isActive: isActive ? 1 : 0
  });

  return getUserRow(targetUserId);
}

async function setUserAdmin(actorId, targetUserId, isAdmin) {
  assertNotSelfAdminRemoval(actorId, targetUserId, isAdmin);

  const target = await getUserRow(targetUserId);
  if (!target) throw new ApiError(404, "User not found");

  await query("UPDATE users SET is_admin = :isAdmin WHERE id = :id", {
    id: targetUserId,
    isAdmin: isAdmin ? 1 : 0
  });

  return getUserRow(targetUserId);
}

module.exports = {
  getOverview,
  listUsers,
  listAllProperties,
  getUserRow,
  setUserActive,
  setUserAdmin
};
