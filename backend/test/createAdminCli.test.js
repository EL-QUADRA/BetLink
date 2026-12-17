const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("path");

describe("create-admin CLI safety", () => {
  it("refuses --password so secrets stay out of shell history", () => {
    const script = path.join(__dirname, "../scripts/create-admin.js");
    const result = spawnSync(
      process.execPath,
      [script, "--email", "admin@example.com", "--password", "should-not-work"],
      { encoding: "utf8" }
    );

    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Refusing --password/);
  });
});
