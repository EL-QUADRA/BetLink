/**
 * Provision the first administrator account without seeding listings or demo users.
 *
 * Usage:
 *   node scripts/create-admin.js --email admin@example.com --name "Site Admin"
 *
 * The password is collected with a hidden interactive prompt (never via --password)
 * so it does not appear in shell history.
 *
 * Optional: --promote  (promote an existing user to admin; password not required)
 */
const path = require("path");
const readline = require("readline");
const bcrypt = require("bcryptjs");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const mysql = require("mysql2/promise");

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1 || !process.argv[index + 1]) return "";
  return process.argv[index + 1];
}

function promptHidden(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    const stdout = process.stdout;

    if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
      const rl = readline.createInterface({ input: stdin, output: stdout });
      rl.question(question, (answer) => {
        rl.close();
        resolve(String(answer || ""));
      });
      return;
    }

    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";
    function onData(char) {
      if (char === "\n" || char === "\r" || char === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("data", onData);
        stdout.write("\n");
        resolve(value);
        return;
      }
      if (char === "\u0003") {
        stdout.write("\n");
        reject(new Error("Cancelled"));
        process.exit(1);
      }
      if (char === "\u007f" || char === "\b") {
        value = value.slice(0, -1);
        return;
      }
      value += char;
    }

    stdin.on("data", onData);
  });
}

async function promptVisible(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  const answer = await new Promise((resolve) => {
    rl.question(question, resolve);
  });
  rl.close();
  return String(answer || "").trim();
}

async function main() {
  if (process.argv.includes("--password")) {
    console.error("Refusing --password for security.");
    console.error("Passwords must be entered interactively so they are not stored in shell history.");
    process.exit(1);
  }

  let email = String(argValue("--email") || "").trim().toLowerCase();
  let name = String(argValue("--name") || "").trim();
  const promote = process.argv.includes("--promote");

  if (!email) {
    email = (await promptVisible("Admin email: ")).toLowerCase();
  }
  if (!email) {
    console.error("Email is required.");
    process.exit(1);
  }

  if (!name && !promote) {
    name = (await promptVisible("Admin display name [Administrator]: ")) || "Administrator";
  }

  let password = "";
  if (!promote) {
    password = await promptHidden("Admin password (hidden): ");
    const confirm = await promptHidden("Confirm password (hidden): ");
    if (!password || password.length < 8) {
      console.error("Password must be at least 8 characters.");
      process.exit(1);
    }
    if (password !== confirm) {
      console.error("Passwords do not match.");
      process.exit(1);
    }
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "betlink",
    ssl:
      String(process.env.DB_SSL || "").toLowerCase() === "true"
        ? { rejectUnauthorized: false }
        : undefined
  });

  const [existing] = await connection.execute(
    "SELECT id, email, is_admin FROM users WHERE email = ? LIMIT 1",
    [email]
  );

  if (existing.length) {
    if (!promote) {
      console.error("A user with that email already exists. Re-run with --promote to make them admin.");
      process.exit(1);
    }
    await connection.execute(
      "UPDATE users SET is_admin = 1, is_active = 1 WHERE id = ?",
      [existing[0].id]
    );
    console.log(`Promoted existing user ${email} to admin (id=${existing[0].id}).`);
  } else {
    if (promote) {
      console.error("No user found to promote. Omit --promote to create a new admin account.");
      process.exit(1);
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await connection.execute(
      `INSERT INTO users (name, email, phone, password_hash, is_admin, is_active)
       VALUES (?, ?, NULL, ?, 1, 1)`,
      [name || "Administrator", email, passwordHash]
    );
    console.log(`Created admin ${email} (id=${result.insertId}).`);
  }

  await connection.end();
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});
