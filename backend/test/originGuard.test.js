const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const {
  isAllowedOrigin,
  normalizeOrigin
} = require("../src/middleware/originGuard");

describe("originGuard helpers", () => {
  it("normalizes origins", () => {
    assert.equal(normalizeOrigin("https://example.com/"), "https://example.com");
  });

  it("allows the request host origin", () => {
    const req = {
      get: (name) => (name === "host" ? "betlink.onrender.com" : ""),
      protocol: "https"
    };
    assert.equal(isAllowedOrigin("https://betlink.onrender.com", req), true);
  });

  it("rejects a foreign origin", () => {
    const req = {
      get: (name) => (name === "host" ? "betlink.onrender.com" : ""),
      protocol: "https"
    };
    assert.equal(isAllowedOrigin("https://evil.example", req), false);
  });
});
