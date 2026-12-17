const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("path");

describe("production seed guard", () => {
  it("refuses to seed when NODE_ENV=production", () => {
    const script = path.join(__dirname, "../scripts/seed.js");
    const result = spawnSync(process.execPath, [script, "--confirm-seed"], {
      env: { ...process.env, NODE_ENV: "production", CONFIRM_SEED: "YES" },
      encoding: "utf8"
    });

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /NODE_ENV=production/);
  });
});
