(function () {
  "use strict";

  var activeId = null;
  var conversationsCache = [];
  var typingTimer = null;
  var peerTyping = false;
  var peerOnline = false;
  var joinedId = null;

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("messages");
    var params = new URLSearchParams(window.location.search);
    if (params.get("c")) activeId = Number(params.get("c"));
    boot();
  });

  function boot() {
    var root = document.getElementById("messages-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML = BetLinkUI.empty({
        icon: "chat",
        title: "Log in to view messages",
        message: "Message property owners and keep your conversations in one place.",
        actionHref: "login.html",
        actionLabel: "Log In"
      });
      return;
    }

    root.innerHTML = BetLinkUI.loading("Loading conversations…");
    BetLinkRealtime.connect()
      .then(function () {
        bindRealtime();
        return refreshConversations(true);
      })
      .catch(function () {
        refreshConversations(true);
      });
  }

  function bindRealtime() {
    BetLinkRealtime.on("message:new", function (payload) {
      if (!payload || !payload.conversationId) return;
      upsertPreview(payload.conversationId, payload.message, payload.conversation);
      if (Number(payload.conversationId) === Number(activeId)) {
        appendBubble(payload.message);
        markActiveRead();
      } else {
        renderListOnly();
      }
    });

    BetLinkRealtime.on("conversation:updated", function (payload) {
      if (!payload || !payload.conversationId) return;
      upsertPreview(payload.conversationId, payload.lastMessage, payload);
      renderListOnly();
    });

    BetLinkRealtime.on("message:read", function (payload) {
      if (!payload || Number(payload.conversationId) !== Number(activeId)) return;
      var user = BetLinkAuth.getCurrentUser();
      if (Number(payload.readerId) === Number(user.id)) return;
      var thread = document.getElementById("message-thread");
      if (!thread) return;
      thread.querySelectorAll(".message-bubble.is-mine").forEach(function (el) {
        el.classList.add("is-read");
      });
    });

    BetLinkRealtime.on("typing:update", function (payload) {
      if (!payload || Number(payload.conversationId) !== Number(activeId)) return;
      var user = BetLinkAuth.getCurrentUser();
      if (Number(payload.userId) === Number(user.id)) return;
      peerTyping = !!payload.typing;
      updateTypingUi();
    });

    BetLinkRealtime.on("presence:update", function (payload) {
      var active = getActive();
      if (!active || !payload) return;
      var user = BetLinkAuth.getCurrentUser();
      var otherId = active.participants.find(function (id) {
        return Number(id) !== Number(user.id);
      });
      if (Number(payload.userId) === Number(otherId)) {
        peerOnline = !!payload.online;
        updatePresenceUi();
      }
    });
  }

  function refreshConversations(fullRender) {
    return BetLinkMessages.getConversationsForUser()
      .then(function (conversations) {
        conversationsCache = conversations || [];
        if (!conversationsCache.length) {
          document.getElementById("messages-root").innerHTML = BetLinkUI.empty({
            icon: "chat",
            title: "No conversations yet",
            message: "Open a property and use Send Message to start a chat.",
            actionHref: "explore.html",
            actionLabel: "Explore Properties"
          });
          return;
        }

        if (
          !activeId ||
          !conversationsCache.some(function (item) {
            return Number(item.id) === Number(activeId);
          })
        ) {
          activeId = conversationsCache[0].id;
        }

        if (fullRender) renderShell();
        else renderListOnly();
        return openConversation(activeId);
      })
      .catch(function (error) {
        document.getElementById("messages-root").innerHTML = BetLinkUI.error({
          title: "Could not load messages",
          message: error.message || "Please try again."
        });
      });
  }

  function renderShell() {
    var root = document.getElementById("messages-root");
    root.innerHTML =
      '<div class="messages-layout">' +
      '<div class="conversation-list" id="conversation-list"></div>' +
      '<div class="message-panel" id="message-panel"></div>' +
      "</div>";
    renderListOnly();
  }

  function renderListOnly() {
    var list = document.getElementById("conversation-list");
    if (!list) return;
    var user = BetLinkAuth.getCurrentUser();

    list.innerHTML = conversationsCache
      .map(function (conversation) {
        var otherId = conversation.participants.find(function (id) {
          return Number(id) !== Number(user.id);
        });
        var otherName =
          (conversation.participantNames && conversation.participantNames[otherId]) ||
          "User";
        var preview =
          (conversation.lastMessage && conversation.lastMessage.text) ||
          conversation.propertyTitle ||
          "Conversation";
        var unread = conversation.unreadCount || 0;
        return (
          '<button type="button" class="conversation-item' +
          (Number(conversation.id) === Number(activeId) ? " is-active" : "") +
          '" data-id="' +
          conversation.id +
          '">' +
          '<div class="conversation-item-top">' +
          "<strong>" +
          BetLinkCards.escapeHtml(otherName) +
          "</strong>" +
          (unread
            ? '<span class="unread-badge">' + unread + "</span>"
            : "") +
          "</div>" +
          '<span class="conversation-preview">' +
          BetLinkCards.escapeHtml(preview) +
          "</span>" +
          "<span>" +
          BetLinkCards.escapeHtml(conversation.propertyTitle || "General") +
          (conversation.lastMessage
            ? " · " + formatTime(conversation.lastMessage.createdAt)
            : "") +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    list.querySelectorAll("[data-id]").forEach(function (button) {
      button.addEventListener("click", function () {
        openConversation(Number(button.getAttribute("data-id")));
      });
    });
  }

  function getActive() {
    return conversationsCache.find(function (item) {
      return Number(item.id) === Number(activeId);
    });
  }

  function openConversation(id) {
    activeId = id;
    peerTyping = false;
    renderListOnly();

    var panel = document.getElementById("message-panel");
    if (!panel) return Promise.resolve();

    panel.innerHTML = BetLinkUI.loading("Opening conversation…");

    return BetLinkMessages.getConversationById(id)
      .then(function (conversation) {
        replaceConversation(conversation);
        renderPanel(conversation);
        return joinAndRead(conversation);
      })
      .catch(function (error) {
        panel.innerHTML = BetLinkUI.error({
          title: "Could not open conversation",
          message: error.message || "Please try again."
        });
      });
  }

  function replaceConversation(conversation) {
    var index = conversationsCache.findIndex(function (item) {
      return Number(item.id) === Number(conversation.id);
    });
    if (index === -1) conversationsCache.unshift(conversation);
    else conversationsCache[index] = Object.assign({}, conversationsCache[index], conversation);
  }

  function joinAndRead(conversation) {
    if (joinedId && joinedId !== conversation.id) {
      BetLinkRealtime.emit("conversation:leave", { conversationId: joinedId });
    }
    joinedId = conversation.id;
    return BetLinkRealtime.emit("conversation:join", {
      conversationId: conversation.id
    }).then(function () {
      return markActiveRead();
    }).then(function () {
      queryPresence(conversation);
    });
  }

  function queryPresence(conversation) {
    var user = BetLinkAuth.getCurrentUser();
    var otherId = conversation.participants.find(function (id) {
      return Number(id) !== Number(user.id);
    });
    BetLinkRealtime.emit("presence:query", { userIds: [otherId] }).then(function (ack) {
      if (ack && ack.statuses) {
        peerOnline = !!ack.statuses[otherId];
        updatePresenceUi();
      }
    });
  }

  function markActiveRead() {
    if (!activeId) return Promise.resolve();
    return BetLinkRealtime.emit("message:read", { conversationId: activeId }).then(
      function (ack) {
        if (ack && ack.ok && ack.conversation) {
          replaceConversation(ack.conversation);
          renderListOnly();
        } else {
          return BetLinkMessages.markRead(activeId).then(function (conversation) {
            replaceConversation(conversation);
            renderListOnly();
          });
        }
      }
    );
  }

  function renderPanel(conversation) {
    var panel = document.getElementById("message-panel");
    var user = BetLinkAuth.getCurrentUser();
    var otherId = conversation.participants.find(function (id) {
      return Number(id) !== Number(user.id);
    });
    var otherName =
      (conversation.participantNames && conversation.participantNames[otherId]) ||
      "User";

    panel.innerHTML =
      '<div class="message-panel-header">' +
      "<strong>" +
      BetLinkCards.escapeHtml(otherName) +
      "</strong>" +
      '<p class="message-meta">' +
      BetLinkCards.escapeHtml(conversation.propertyTitle || "Conversation") +
      ' · <span id="presence-label">' +
      (peerOnline ? "Online" : "Offline") +
      "</span></p>" +
      '<p class="typing-indicator" id="typing-indicator" hidden>Typing…</p>' +
      "</div>" +
      '<div class="message-thread" id="message-thread"></div>' +
      '<form class="message-compose" id="message-form">' +
      '<label class="visually-hidden" for="message-input">Message</label>' +
      '<input id="message-input" type="text" placeholder="Write a message..." required maxlength="4000" autocomplete="off">' +
      '<button class="btn btn-primary" type="submit">Send</button>' +
      "</form>";

    var thread = document.getElementById("message-thread");
    thread.innerHTML = (conversation.messages || [])
      .map(function (message) {
        return bubbleHtml(message, user.id);
      })
      .join("");
    thread.scrollTop = thread.scrollHeight;

    var input = document.getElementById("message-input");
    input.addEventListener("input", function () {
      BetLinkRealtime.emit("typing:start", { conversationId: activeId });
      window.clearTimeout(typingTimer);
      typingTimer = window.setTimeout(function () {
        BetLinkRealtime.emit("typing:stop", { conversationId: activeId });
      }, 1200);
    });

    document.getElementById("message-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = "";
      BetLinkRealtime.emit("typing:stop", { conversationId: activeId });
      BetLinkRealtime.emit("message:send", {
        conversationId: activeId,
        text: text
      }).then(function (ack) {
        if (ack && ack.ok && ack.message) {
          appendBubble(ack.message);
          upsertPreview(activeId, ack.message);
          renderListOnly();
          return;
        }
        BetLinkMessages.appendMessage(activeId, user.id, text)
          .then(function (conversation) {
            replaceConversation(conversation);
            renderPanel(conversation);
            renderListOnly();
          })
          .catch(function (error) {
            window.alert(error.message || "Could not send message.");
          });
      });
    });
  }

  function bubbleHtml(message, userId) {
    var mine = Number(message.senderId) === Number(userId);
    return (
      '<div class="message-bubble' +
      (mine ? " is-mine" : "") +
      (mine && message.readAt ? " is-read" : "") +
      '" data-message-id="' +
      message.id +
      '">' +
      "<div>" +
      BetLinkCards.escapeHtml(message.text) +
      "</div>" +
      '<small class="message-time">' +
      formatTime(message.createdAt) +
      (mine ? (message.readAt ? " · Read" : " · Sent") : "") +
      "</small>" +
      "</div>"
    );
  }

  function appendBubble(message) {
    var thread = document.getElementById("message-thread");
    if (!thread) return;
    if (thread.querySelector('[data-message-id="' + message.id + '"]')) return;
    var user = BetLinkAuth.getCurrentUser();
    thread.insertAdjacentHTML("beforeend", bubbleHtml(message, user.id));
    thread.scrollTop = thread.scrollHeight;
  }

  function upsertPreview(conversationId, message, extras) {
    var index = conversationsCache.findIndex(function (item) {
      return Number(item.id) === Number(conversationId);
    });
    if (index === -1) {
      refreshConversations(false);
      return;
    }
    var item = conversationsCache[index];
    item.lastMessage = message || item.lastMessage;
    if (extras && extras.updatedAt) item.updatedAt = extras.updatedAt;
    if (Number(conversationId) !== Number(activeId) && message) {
      var user = BetLinkAuth.getCurrentUser();
      if (Number(message.senderId) !== Number(user.id)) {
        item.unreadCount = (item.unreadCount || 0) + 1;
      }
    } else if (Number(conversationId) === Number(activeId)) {
      item.unreadCount = 0;
    }
    conversationsCache.splice(index, 1);
    conversationsCache.unshift(item);
  }

  function updateTypingUi() {
    var el = document.getElementById("typing-indicator");
    if (!el) return;
    el.hidden = !peerTyping;
  }

  function updatePresenceUi() {
    var el = document.getElementById("presence-label");
    if (!el) return;
    el.textContent = peerOnline ? "Online" : "Offline";
  }

  function formatTime(value) {
    if (!value) return "";
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  }
})();
