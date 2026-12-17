const bcrypt = require("bcryptjs");
const { query } = require("../config/db");
const ApiError = require("../utils/ApiError");
const { signToken } = require("../utils/tokens");
const publicUser = require("../utils/publicUser");

async function findByEmail(email) {
  const rows = await query(
    "SELECT * FROM users WHERE email = :email LIMIT 1",
    { email: String(email).trim().toLowerCase() }
  );
  return rows[0] || null;
}

async function register({ name, email, phone, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await findByEmail(normalizedEmail);
  if (existing) {
    throw new ApiError(409, "An account with that email already exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    `INSERT INTO users (name, email, phone, password_hash, is_admin)
     VALUES (:name, :email, :phone, :passwordHash, 0)`,
    {
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : null,
      passwordHash
    }
  );

  const rows = await query(
    "SELECT id, name, email, phone, is_admin, created_at FROM users WHERE id = :id",
    { id: result.insertId }
  );
  const user = publicUser(rows[0]);
  return {
    user,
    token: signToken({ id: user.id, email: user.email, is_admin: user.isAdmin })
  };
}

async function login({ email, password }) {
  const userRow = await findByEmail(email);
  if (!userRow || !userRow.is_active) {
    throw new ApiError(401, "Invalid email or password");
  }

  const ok = await bcrypt.compare(password, userRow.password_hash);
  if (!ok) {
    throw new ApiError(401, "Invalid email or password");
  }

  const user = publicUser(userRow);
  return {
    user,
    token: signToken(userRow)
  };
}

async function getById(id) {
  const rows = await query(
    "SELECT id, name, email, phone, is_admin, is_active, created_at FROM users WHERE id = :id LIMIT 1",
    { id }
  );
  if (!rows.length || !rows[0].is_active) return null;
  return publicUser(rows[0]);
}

async function updateProfile(userId, { name, email, phone }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const conflict = await query(
    "SELECT id FROM users WHERE email = :email AND id <> :id LIMIT 1",
    { email: normalizedEmail, id: userId }
  );
  if (conflict.length) {
    throw new ApiError(409, "That email belongs to another account");
  }

  await query(
    `UPDATE users
     SET name = :name, email = :email, phone = :phone
     WHERE id = :id`,
    {
      id: userId,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : null
    }
  );

  return getById(userId);
}

module.exports = {
  register,
  login,
  getById,
  updateProfile
};
