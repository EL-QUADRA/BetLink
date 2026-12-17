const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

describe("BetLink package metadata", () => {
  it("declares required dependencies", () => {
    const pkg = require("../package.json");
    assert.ok(pkg.dependencies.express);
    assert.ok(pkg.dependencies.mysql2);
    assert.ok(pkg.dependencies.bcryptjs);
    assert.ok(pkg.dependencies.jsonwebtoken);
    assert.ok(pkg.dependencies["socket.io"]);
    assert.ok(pkg.dependencies.helmet);
    assert.ok(pkg.dependencies["express-rate-limit"]);
    assert.ok(pkg.dependencies["cookie-parser"]);
    assert.ok(pkg.dependencies.multer);
    assert.ok(pkg.dependencies.cloudinary);
  });
});
