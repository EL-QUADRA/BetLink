/**
 * Local messaging store. Messages are never delivered externally.
 */
(function (global) {
  "use strict";

  var Storage = global.BetLinkStorage;

  function getSeed() {
    return (global.BetLinkData && global.BetLinkData.conversations) || [];
  }

  function getAllConversations() {
    var stored = Storage.readJson(Storage.KEYS.conversations, null);
    if (stored) return stored;
    return JSON.parse(JSON.stringify(getSeed()));
  }

  function saveAll(conversations) {
    Storage.writeJson(Storage.KEYS.conversations, conversations);
  }

  function ensureInitialized() {
    if (!localStorage.getItem(Storage.KEYS.conversations)) {
      saveAll(getAllConversations());
    }
  }

  function getConversationsForUser(userId) {
    return getAllConversations()
      .filter(function (conversation) {
        return conversation.participants.indexOf(userId) !== -1;
      })
      .sort(function (a, b) {
        return String(b.updatedAt).localeCompare(String(a.updatedAt));
      });
  }

  function getConversationById(id) {
    return getAllConversations().find(function (conversation) {
      return conversation.id === id;
    }) || null;
  }

  function findConversation(userId, otherUserId, propertyId) {
    return getAllConversations().find(function (conversation) {
      var hasUsers =
        conversation.participants.indexOf(userId) !== -1 &&
        conversation.participants.indexOf(otherUserId) !== -1;
      var sameProperty = !propertyId || conversation.propertyId === propertyId;
      return hasUsers && sameProperty;
    }) || null;
  }

  function appendMessage(conversationId, senderId, text) {
    ensureInitialized();
    var conversations = getAllConversations();
    var updated = null;
    var now = new Date().toISOString();

    conversations = conversations.map(function (conversation) {
      if (conversation.id !== conversationId) return conversation;
      var message = {
        id: "m" + Date.now(),
        senderId: senderId,
        text: String(text || "").trim(),
        createdAt: now
      };
      updated = Object.assign({}, conversation, {
        updatedAt: now,
        messages: conversation.messages.concat([message])
      });
      return updated;
    });

    saveAll(conversations);
    return updated;
  }

  function startOrContinue(userId, otherUserId, propertyId, text) {
    ensureInitialized();
    var existing = findConversation(userId, otherUserId, propertyId);
    if (existing) {
      return appendMessage(existing.id, userId, text);
    }

    var conversations = getAllConversations();
    var now = new Date().toISOString();
    var conversation = {
      id: "c" + Date.now(),
      participants: [userId, otherUserId],
      propertyId: propertyId || null,
      updatedAt: now,
      messages: [
        {
          id: "m" + Date.now(),
          senderId: userId,
          text: String(text || "").trim(),
          createdAt: now
        }
      ]
    };
    conversations.unshift(conversation);
    saveAll(conversations);
    return conversation;
  }

  global.BetLinkMessages = {
    getAllConversations: getAllConversations,
    getConversationsForUser: getConversationsForUser,
    getConversationById: getConversationById,
    appendMessage: appendMessage,
    startOrContinue: startOrContinue,
    ensureInitialized: ensureInitialized
  };
})(window);
