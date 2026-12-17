/**
 * Applies non-destructive SQL migrations from backend/database/migrations.
 * Never truncates or seeds data.
 */
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mysql = require("mysql2/promise");

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "betlink",
    multipleStatements: true,
    ssl:
      String(process.env.DB_SSL || "").toLowerCase() === "true"
        ? { rejectUnauthorized: false }
        : undefined
  });

  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(190) NOT NULL,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  const dir = path.join(__dirname, "../database/migrations");
  const files = fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const [rows] = await connection.query(
      "SELECT id FROM schema_migrations WHERE id = ? LIMIT 1",
      [file]
    );
    if (rows.length) {
      console.log(`skip ${file}`);
      continue;
    }

    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    console.log(`apply ${file}`);
    try {
      await connection.query(sql);
    } catch (error) {
      // Ignore duplicate-column / duplicate-index when partially applied.
      if (error && (error.code === "ER_DUP_FIELDNAME" || error.code === "ER_DUP_KEYNAME")) {
        console.warn(`  note: ${error.code} (already present)`);
      } else {
        throw error;
      }
    }
    await connection.query("INSERT INTO schema_migrations (id) VALUES (?)", [file]);
  }

  await connection.end();
  console.log("Migrations complete.");
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
