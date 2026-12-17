const { verifyToken } = require("../utils/tokens");
const ApiError = require("../utils/ApiError");
const { query } = require("../config/db");
const publicUser = require("../utils/publicUser");
const { extractToken } = require("../utils/authCookies");

/**
 * Resolve the current user from a Bearer JWT or HTTP-only auth cookie.
 * Always re-checks is_active in MySQL so a previously issued token
 * stops working as soon as an admin deactivates the account.
 */
async function resolveAuthState(req) {
  const token = extractToken(req);
  if (!token) {
    return { user: null, reason: "missing_token" };
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Token expired");
    }
    throw new ApiError(401, "Invalid or expired token");
  }

  const rows = await query(
    "SELECT id, name, email, phone, is_admin, is_active, created_at FROM users WHERE id = :id LIMIT 1",
    { id: payload.sub }
  );

  if (!rows.length) {
    return { user: null, reason: "user_missing" };
  }

  if (!rows[0].is_active) {
    return { user: null, reason: "deactivated", row: rows[0] };
  }

  return { user: publicUser(rows[0]), reason: null, token };
}

async function optionalAuth(req, res, next) {
  try {
    const state = await resolveAuthState(req);
    req.user = state.user;
    next();
  } catch (error) {
    req.user = null;
    next();
  }
}

async function requireAuth(req, res, next) {
  try {
    const state = await resolveAuthState(req);
    if (state.reason === "deactivated") {
      throw new ApiError(
        403,
        "This account has been deactivated. Contact an administrator."
      );
    }
    if (!state.user) {
      throw new ApiError(401, "Authentication required");
    }
    req.user = state.user;
    next();
  } catch (error) {
    next(error);
  }
}

async function requireAdmin(req, res, next) {
  try {
    const state = await resolveAuthState(req);
    if (state.reason === "deactivated") {
      throw new ApiError(
        403,
        "This account has been deactivated. Contact an administrator."
      );
    }
    if (!state.user) {
      throw new ApiError(401, "Authentication required");
    }
    if (!state.user.isAdmin) {
      throw new ApiError(403, "Admin access required");
    }
    req.user = state.user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  optionalAuth,
  requireAuth,
  requireAdmin,
  resolveAuthState
};
