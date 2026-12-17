const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { validateMessageText } = require("../src/services/messageService");

describe("message validation", () => {
  it("rejects empty messages", () => {
    assert.throws(() => validateMessageText("   "), (error) => error.status === 400);
  });

  it("rejects overly long messages", () => {
    assert.throws(
      () => validateMessageText("x".repeat(4001)),
      (error) => error.status === 400
    );
  });

  it("trims and accepts valid messages", () => {
    assert.equal(validateMessageText("  hello  "), "hello");
  });
});
