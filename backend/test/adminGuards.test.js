const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  assertNotSelfDeactivation,
  assertNotSelfAdminRemoval
} = require("../src/utils/adminGuards");

describe("adminGuards", () => {
  it("allows an admin to deactivate another user", () => {
    assert.doesNotThrow(() => assertNotSelfDeactivation(1, 2, false));
  });

  it("prevents an admin from deactivating themselves", () => {
    assert.throws(
      () => assertNotSelfDeactivation(5, 5, false),
      (error) => error.status === 400
    );
  });

  it("allows an admin to reactivate themselves", () => {
    assert.doesNotThrow(() => assertNotSelfDeactivation(5, 5, true));
  });

  it("prevents an admin from removing their own admin access", () => {
    assert.throws(
      () => assertNotSelfAdminRemoval(3, 3, false),
      (error) => error.status === 400
    );
  });

  it("allows changing another user's admin flag", () => {
    assert.doesNotThrow(() => assertNotSelfAdminRemoval(1, 2, false));
  });
});
