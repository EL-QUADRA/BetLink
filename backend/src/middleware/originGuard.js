const env = require("../config/env");
const ApiError = require("../utils/ApiError");

function normalizeOrigin(value) {
  if (!value) return "";
  try {
    return new URL(value).origin;
  } catch (error) {
    return String(value).replace(/\/$/, "");
  }
}

function allowedOriginsFor(req) {
  const allowed = new Set();
  const host = req.get("host");
  if (host) {
    const proto = req.protocol || "https";
    allowed.add(`${proto}://${host}`);
  }
  if (env.appPublicUrl) {
    allowed.add(normalizeOrigin(env.appPublicUrl));
  }
  if (env.corsOrigin) {
    env.corsOrigin.split(",").forEach((value) => {
      const origin = normalizeOrigin(value.trim());
      if (origin) allowed.add(origin);
    });
  }
  return allowed;
}

function isAllowedOrigin(origin, req) {
  if (!origin) return false;
  return allowedOriginsFor(req).has(normalizeOrigin(origin));
}

/**
 * CSRF mitigation for cookie-authenticated mutating requests.
 * Bearer-only API clients (no auth cookie) are not blocked by this guard.
 */
function originGuard(req, res, next) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return next();
  }

  const hasAuthCookie = !!(req.cookies && req.cookies[env.cookie.name]);
  if (!hasAuthCookie) {
    return next();
  }

  const originHeader = req.headers.origin;
  if (originHeader) {
    if (!isAllowedOrigin(originHeader, req)) {
      return next(new ApiError(403, "Invalid request origin"));
    }
    return next();
  }

  const referer = req.headers.referer || req.headers.referrer;
  if (referer) {
    try {
      const refererOrigin = new URL(referer).origin;
      if (!isAllowedOrigin(refererOrigin, req)) {
        return next(new ApiError(403, "Invalid request origin"));
      }
      return next();
    } catch (error) {
      return next(new ApiError(403, "Invalid request origin"));
    }
  }

  if (env.isProduction) {
    return next(new ApiError(403, "Missing request origin"));
  }

  return next();
}

module.exports = {
  originGuard,
  isAllowedOrigin,
  allowedOriginsFor,
  normalizeOrigin
};
