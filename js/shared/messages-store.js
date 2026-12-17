(function (global) {
  "use strict";

  async function getConversationsForUser() {
    var result = await global.BetLinkApi.get("/api/messages");
    return result.data.items || [];
  }

  async function getConversationById(id) {
    var result = await global.BetLinkApi.get("/api/messages/" + id);
    return result.data.conversation;
  }

  async function appendMessage(conversationId, senderId, text) {
    var result = await global.BetLinkApi.post(
      "/api/messages/" + conversationId + "/messages",
      { text: text }
    );
    return result.data.conversation;
  }

  async function startOrContinue(userId, otherUserId, propertyId, text) {
    var result = await global.BetLinkApi.post("/api/messages", {
      otherUserId: otherUserId,
      propertyId: propertyId,
      text: text
    });
    return result.data.conversation;
  }

  async function markRead(conversationId) {
    var result = await global.BetLinkApi.post("/api/messages/" + conversationId + "/read", {});
    return result.data.conversation;
  }

  global.BetLinkMessages = {
    getConversationsForUser: getConversationsForUser,
    getConversationById: getConversationById,
    appendMessage: appendMessage,
    startOrContinue: startOrContinue,
    markRead: markRead,
    ensureInitialized: function () {}
  };
})(window);
