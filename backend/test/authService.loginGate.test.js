const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcryptjs");

/**
 * Lightweight gate logic mirror used by authService.login.
 * Keeps the deactivated-user rule testable without requiring MySQL.
 */
function loginGate(userRow, passwordMatches) {
  if (!userRow || !userRow.is_active) {
    return { ok: false, status: 401, message: "Invalid email or password" };
  }
  if (!passwordMatches) {
    return { ok: false, status: 401, message: "Invalid email or password" };
  }
  return { ok: true };
}

describe("loginGate for deactivated users", () => {
  it("rejects deactivated accounts even with a correct password flag", () => {
    const result = loginGate({ id: 1, is_active: 0 }, true);
    assert.equal(result.ok, false);
    assert.equal(result.status, 401);
  });

  it("allows active accounts when password matches", () => {
    const result = loginGate({ id: 1, is_active: 1 }, true);
    assert.equal(result.ok, true);
  });

  it("can verify bcrypt hashes used by the project", async () => {
    const hash = await bcrypt.hash("Password123!", 10);
    assert.equal(await bcrypt.compare("Password123!", hash), true);
    assert.equal(await bcrypt.compare("wrong", hash), false);
  });
});
