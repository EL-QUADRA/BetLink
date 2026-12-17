const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");

describe("user-facing copy hygiene", () => {
  it("login/register pages no longer advertise demo accounts", () => {
    const login = fs.readFileSync(
      path.join(__dirname, "../../pages/login.html"),
      "utf8"
    );
    const register = fs.readFileSync(
      path.join(__dirname, "../../pages/register.html"),
      "utf8"
    );

    assert.doesNotMatch(login, /Create a demo account/i);
    assert.doesNotMatch(register, /Create Demo Account/i);
    assert.match(register, /Sign Up/);
  });
});
