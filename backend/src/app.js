const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");
const fs = require("fs");
const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { originGuard } = require("./middleware/originGuard");

const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const requestRoutes = require("./routes/requestRoutes");
const messageRoutes = require("./routes/messageRoutes");
const profileRoutes = require("./routes/profileRoutes");
const contactRoutes = require("./routes/contactRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const frontendRoot = path.join(__dirname, "../..");

if (env.trustProxy) {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  })
);

const corsOptions = env.corsOrigin
  ? {
      origin: env.corsOrigin.split(",").map((value) => value.trim()),
      credentials: true
    }
  : undefined;

if (corsOptions) {
  app.use(cors(corsOptions));
}

app.use(morgan(env.isProduction ? "combined" : "dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api", originGuard);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 40 : 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication attempts. Please try again later."
  }
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.isProduction ? 600 : 2000,
  standardHeaders: true,
  legacyHeaders: false
});

app.get("/api/health", async (req, res) => {
  let database = "unknown";
  try {
    const { ping } = require("./config/db");
    await ping();
    database = "connected";
  } catch (error) {
    database = "disconnected";
  }

  const frontendIndex = path.join(frontendRoot, "index.html");
  const migrationsDir = path.join(__dirname, "../database/migrations");

  res.json({
    success: true,
    message: "BetLink API is running",
    data: {
      database,
      environment: env.nodeEnv,
      uploadsConfigured: require("./services/uploadService").isConfigured(),
      realtime: true,
      socketPath: "/socket.io",
      frontend: {
        rootResolved: frontendRoot,
        indexPresent: fs.existsSync(frontendIndex)
      },
      migrationsDirPresent: fs.existsSync(migrationsDir)
    }
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", apiLimiter);
app.use("/api/properties", propertyRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/admin", adminRoutes);

app.use("/images", express.static(path.join(frontendRoot, "images")));
app.use("/css", express.static(path.join(frontendRoot, "css")));
app.use("/js", express.static(path.join(frontendRoot, "js")));
app.use("/pages", express.static(path.join(frontendRoot, "pages")));
app.use(express.static(frontendRoot));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendRoot, "index.html"));
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
