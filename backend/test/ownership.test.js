const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

function canModifyListing(property, actor) {
  if (!property || !actor) return false;
  if (actor.isAdmin) return true;
  return Number(property.ownerId) === Number(actor.id);
}

describe("listing ownership rules", () => {
  const listing = { id: 9, ownerId: 4 };

  it("allows the owner to modify their listing", () => {
    assert.equal(canModifyListing(listing, { id: 4, isAdmin: false }), true);
  });

  it("blocks a different non-admin user", () => {
    assert.equal(canModifyListing(listing, { id: 7, isAdmin: false }), false);
  });

  it("allows an admin to modify any listing", () => {
    assert.equal(canModifyListing(listing, { id: 1, isAdmin: true }), true);
  });
});
