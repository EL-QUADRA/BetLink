const path = require("path");
const crypto = require("crypto");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const PLACEHOLDER_SECRETS = new Set([
  "",
  "change_this_to_a_long_random_string",
  "dev_only_change_me",
  "betlink_dev_secret_change_me"
]);

const rawJwtSecret = process.env.JWT_SECRET || "";
const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";

if (!rawJwtSecret || PLACEHOLDER_SECRETS.has(rawJwtSecret)) {
  const message =
    "JWT_SECRET is missing or still a placeholder. Copy backend/.env.example to backend/.env and set a strong secret. Generate one with: node -e \"console.log(require('crypto').randomBytes(48).toString('hex'))\"";
  if (isProduction) {
    throw new Error(message);
  }
  console.warn(`[betlink] WARNING: ${message}`);
}

function parseDatabaseUrl(urlValue) {
  if (!urlValue) return null;
  try {
    const parsed = new URL(urlValue);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username || ""),
      password: decodeURIComponent(parsed.password || ""),
      database: (parsed.pathname || "").replace(/^\//, "") || "betlink"
    };
  } catch (error) {
    console.warn("[betlink] Invalid DATABASE_URL; falling back to DB_* variables.");
    return null;
  }
}

const fromUrl = parseDatabaseUrl(process.env.DATABASE_URL);
const sslRequested =
  String(process.env.DB_SSL || "").toLowerCase() === "true" ||
  String(process.env.MYSQL_SSL || "").toLowerCase() === "true" ||
  isProduction;

const env = {
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || "0.0.0.0",
  nodeEnv,
  isProduction,
  trustProxy: String(process.env.TRUST_PROXY || (isProduction ? "1" : "0")) !== "0",
  db: {
    host: (fromUrl && fromUrl.host) || process.env.DB_HOST || "localhost",
    port: (fromUrl && fromUrl.port) || Number(process.env.DB_PORT || 3306),
    user: (fromUrl && fromUrl.user) || process.env.DB_USER || "root",
    password:
      (fromUrl && fromUrl.password) ||
      process.env.DB_PASSWORD ||
      "",
    database: (fromUrl && fromUrl.database) || process.env.DB_NAME || "betlink",
    ssl: sslRequested
      ? { rejectUnauthorized: String(process.env.DB_SSL_REJECT_UNAUTHORIZED || "false") !== "false" }
      : undefined
  },
  jwt: {
    secret:
      rawJwtSecret && !PLACEHOLDER_SECRETS.has(rawJwtSecret)
        ? rawJwtSecret
        : crypto.randomBytes(48).toString("hex"),
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  },
  cookie: {
    name: process.env.AUTH_COOKIE_NAME || "betlink_token",
    secure: String(process.env.COOKIE_SECURE || (isProduction ? "true" : "false")) === "true",
    sameSite: process.env.COOKIE_SAMESITE || (isProduction ? "lax" : "lax"),
    maxAgeMs: Number(process.env.COOKIE_MAX_AGE_MS || 7 * 24 * 60 * 60 * 1000)
  },
  corsOrigin: process.env.CORS_ORIGIN || "",
  // Public site URL used for CSRF/origin checks (e.g. https://betlink.onrender.com)
  appPublicUrl: process.env.APP_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || "",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
    folder: process.env.CLOUDINARY_FOLDER || "betlink"
  }
};

env.cloudinary.enabled = !!(
  env.cloudinary.cloudName &&
  env.cloudinary.apiKey &&
  env.cloudinary.apiSecret
);

if (!rawJwtSecret || PLACEHOLDER_SECRETS.has(rawJwtSecret)) {
  console.warn(
    "[betlink] Using an ephemeral JWT secret for this process. Tokens will not survive server restarts until JWT_SECRET is set in .env."
  );
}

module.exports = env;
