const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

function canAccessConversation(conversation, userId) {
  if (!conversation || !userId) return false;
  return (
    Number(conversation.user_one_id) === Number(userId) ||
    Number(conversation.user_two_id) === Number(userId)
  );
}

describe("conversation authorization rules", () => {
  const conversation = { id: 3, user_one_id: 10, user_two_id: 20 };

  it("allows a participant", () => {
    assert.equal(canAccessConversation(conversation, 10), true);
    assert.equal(canAccessConversation(conversation, 20), true);
  });

  it("blocks a non-participant", () => {
    assert.equal(canAccessConversation(conversation, 99), false);
  });
});
