const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { canViewProperty } = require("../src/utils/propertyAccess");

describe("canViewProperty", () => {
  const active = { id: 1, status: "active", ownerId: 10 };
  const rented = { id: 2, status: "rented", ownerId: 10 };
  const hidden = { id: 3, status: "hidden", ownerId: 10 };

  it("allows anyone to view active listings", () => {
    assert.equal(canViewProperty(active, null), true);
    assert.equal(canViewProperty(active, { id: 99, isAdmin: false }), true);
  });

  it("allows anyone to view rented listings", () => {
    assert.equal(canViewProperty(rented, null), true);
  });

  it("blocks public access to hidden listings", () => {
    assert.equal(canViewProperty(hidden, null), false);
    assert.equal(canViewProperty(hidden, { id: 99, isAdmin: false }), false);
  });

  it("allows the owner to view a hidden listing", () => {
    assert.equal(canViewProperty(hidden, { id: 10, isAdmin: false }), true);
  });

  it("allows an admin to view a hidden listing", () => {
    assert.equal(canViewProperty(hidden, { id: 1, isAdmin: true }), true);
  });

  it("returns false for missing property", () => {
    assert.equal(canViewProperty(null, null), false);
  });
});
