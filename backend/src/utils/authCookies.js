const env = require("../config/env");

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    maxAge: env.cookie.maxAgeMs,
    path: "/"
  };
}

function setAuthCookie(res, token) {
  res.cookie(env.cookie.name, token, cookieOptions());
}

function clearAuthCookie(res) {
  res.clearCookie(env.cookie.name, {
    httpOnly: true,
    secure: env.cookie.secure,
    sameSite: env.cookie.sameSite,
    path: "/"
  });
}

function extractToken(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7);
  }
  if (req.cookies && req.cookies[env.cookie.name]) {
    return req.cookies[env.cookie.name];
  }
  return null;
}

module.exports = {
  setAuthCookie,
  clearAuthCookie,
  extractToken,
  cookieOptions
};
