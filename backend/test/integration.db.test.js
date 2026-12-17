const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const fs = require("fs");

const envPath = path.join(__dirname, "../.env");
const hasEnv = fs.existsSync(envPath);
const runDbTests = process.env.RUN_DB_TESTS === "1";

describe("database integration (optional)", () => {
  it("is skipped unless RUN_DB_TESTS=1", async (t) => {
    if (!runDbTests || !hasEnv) {
      t.skip(
        "Skipped: set RUN_DB_TESTS=1 with MySQL available to exercise DB integration"
      );
      return;
    }

    const { query, ping } = require("../src/config/db");
    await ping();
    const rows = await query("SELECT DATABASE() AS db_name");
    assert.ok(rows[0].db_name);
  });

  it("rejects deactivated users at the auth resolver when DB is available", async (t) => {
    if (!runDbTests || !hasEnv) {
      t.skip(
        "Skipped: set RUN_DB_TESTS=1 with MySQL available to exercise DB integration"
      );
      return;
    }

    const { query } = require("../src/config/db");
    const { resolveAuthState } = require("../src/middleware/auth");
    const { signToken } = require("../src/utils/tokens");

    const users = await query(
      "SELECT id, email, is_admin, is_active FROM users WHERE email = :email LIMIT 1",
      { email: "sara@example.com" }
    );

    if (!users.length) {
      t.skip("Skipped: seed data not present (run CONFIRM_SEED=YES npm run seed)");
      return;
    }

    const token = signToken(users[0]);
    const original = users[0].is_active;

    await query("UPDATE users SET is_active = 0 WHERE id = :id", { id: users[0].id });
    try {
      const req = { headers: { authorization: "Bearer " + token }, cookies: {} };
      const state = await resolveAuthState(req);
      assert.equal(state.reason, "deactivated");
      assert.equal(state.user, null);
    } finally {
      await query("UPDATE users SET is_active = :active WHERE id = :id", {
        id: users[0].id,
        active: original
      });
    }
  });
});
