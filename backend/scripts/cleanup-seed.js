/**
 * Removes known development seed accounts and their cascading data.
 * Does NOT truncate tables and does NOT delete non-seed users.
 *
 * Required confirmation:
 *   CONFIRM_CLEANUP=YES node scripts/cleanup-seed.js
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mysql = require("mysql2/promise");

const SEED_EMAILS = [
  "admin@betlink.local",
  "hanna@example.com",
  "daniel@example.com",
  "sara@example.com",
  "yonas@example.com"
];

async function main() {
  if (process.env.CONFIRM_CLEANUP !== "YES") {
    console.error("Cleanup aborted to protect user data.");
    console.error("This removes ONLY known seed emails:");
    SEED_EMAILS.forEach((email) => console.error("  - " + email));
    console.error("Run with:");
    console.error("  CONFIRM_CLEANUP=YES node scripts/cleanup-seed.js");
    process.exit(1);
  }

  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to run seed cleanup while NODE_ENV=production.");
    process.exit(1);
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "betlink"
  });

  const [rows] = await connection.query(
    `SELECT id, email FROM users WHERE email IN (?)`,
    [SEED_EMAILS]
  );

  if (!rows.length) {
    console.log("No seed users found. Nothing to delete.");
    await connection.end();
    return;
  }

  const ids = rows.map((row) => row.id);
  console.log("Deleting seed users:", rows.map((row) => row.email).join(", "));
  await connection.query(`DELETE FROM users WHERE id IN (?)`, [ids]);
  console.log("Seed accounts removed. Cascading FK deletes cleaned related rows.");
  await connection.end();
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
