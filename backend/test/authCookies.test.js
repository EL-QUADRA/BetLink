const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { extractToken } = require("../src/utils/authCookies");

describe("auth token extraction", () => {
  it("prefers Authorization Bearer tokens", () => {
    const token = extractToken({
      headers: { authorization: "Bearer abc.def.ghi" },
      cookies: { betlink_token: "cookie-token" }
    });
    assert.equal(token, "abc.def.ghi");
  });

  it("falls back to the HTTP-only cookie", () => {
    const token = extractToken({
      headers: {},
      cookies: { betlink_token: "cookie-token" }
    });
    assert.equal(token, "cookie-token");
  });

  it("returns null when no token is present", () => {
    assert.equal(extractToken({ headers: {}, cookies: {} }), null);
  });
});
