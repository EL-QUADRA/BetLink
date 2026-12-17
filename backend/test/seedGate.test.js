const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("path");

describe("seed script safeguards", () => {
  it("aborts without CONFIRM_SEED or --confirm-seed", () => {
    const script = path.join(__dirname, "../scripts/seed.js");
    const result = spawnSync(process.execPath, [script], {
      env: { ...process.env, CONFIRM_SEED: "" },
      encoding: "utf8"
    });

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Seed aborted to protect existing data/);
    assert.match(result.stderr, /CONFIRM_SEED=YES/);
  });
});
