(function () {
  "use strict";

  var activeId = null;

  document.addEventListener("DOMContentLoaded", function () {
    BetLinkAccountNav.renderAccountNav("messages");
    BetLinkMessages.ensureInitialized();
    render();
  });

  function render() {
    var root = document.getElementById("messages-root");
    if (!root) return;

    if (!BetLinkAuth.isLoggedIn()) {
      root.innerHTML =
        '<div class="empty-state"><h2>Log in to view messages</h2>' +
        '<a class="btn btn-primary" href="login.html">Log In</a></div>';
      return;
    }

    var user = BetLinkAuth.getCurrentUser();
    var conversations = BetLinkMessages.getConversationsForUser(user.id);

    if (!conversations.length) {
      root.innerHTML =
        '<div class="empty-state"><h2>No conversations yet</h2>' +
        "<p>Open a property and use Send Message to start a local demo chat.</p>" +
        '<a class="btn btn-primary" href="explore.html">Explore Properties</a></div>';
      return;
    }

    if (!activeId || !conversations.some(function (item) { return item.id === activeId; })) {
      activeId = conversations[0].id;
    }

    var active = conversations.find(function (item) {
      return item.id === activeId;
    });

    root.innerHTML =
      '<div class="messages-layout">' +
      '<div class="conversation-list" id="conversation-list"></div>' +
      '<div class="message-panel" id="message-panel"></div>' +
      "</div>";

    var list = document.getElementById("conversation-list");
    list.innerHTML = conversations
      .map(function (conversation) {
        var otherId = conversation.participants.find(function (id) {
          return id !== user.id;
        });
        var other = BetLinkAuth.getAllUsers().find(function (item) {
          return item.id === otherId;
        });
        var property = BetLinkProperties.getPropertyById(conversation.propertyId);
        return (
          '<button type="button" class="conversation-item' +
          (conversation.id === activeId ? " is-active" : "") +
          '" data-id="' +
          conversation.id +
          '">' +
          "<strong>" +
          BetLinkCards.escapeHtml((other && other.name) || "User") +
          "</strong>" +
          "<span>" +
          BetLinkCards.escapeHtml((property && property.title) || "General") +
          "</span>" +
          "</button>"
        );
      })
      .join("");

    list.querySelectorAll("[data-id]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeId = button.getAttribute("data-id");
        render();
      });
    });

    var panel = document.getElementById("message-panel");
    var otherId = active.participants.find(function (id) {
      return id !== user.id;
    });
    var other = BetLinkAuth.getAllUsers().find(function (item) {
      return item.id === otherId;
    });

    panel.innerHTML =
      '<div class="message-panel-header">' +
      "<strong>" + BetLinkCards.escapeHtml((other && other.name) || "User") + "</strong>" +
      '<p class="demo-note" style="margin:10px 0 0">Local prototype conversation</p>' +
      "</div>" +
      '<div class="message-thread" id="message-thread"></div>' +
      '<form class="message-compose" id="message-form">' +
      '<label class="visually-hidden" for="message-input">Message</label>' +
      '<input id="message-input" type="text" placeholder="Write a demo message..." required>' +
      '<button class="btn btn-primary" type="submit">Send</button>' +
      "</form>";

    var thread = document.getElementById("message-thread");
    thread.innerHTML = active.messages
      .map(function (message) {
        var mine = message.senderId === user.id;
        return (
          '<div class="message-bubble' + (mine ? " is-mine" : "") + '">' +
          BetLinkCards.escapeHtml(message.text) +
          "</div>"
        );
      })
      .join("");
    thread.scrollTop = thread.scrollHeight;

    document.getElementById("message-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var input = document.getElementById("message-input");
      var text = input.value.trim();
      if (!text) return;
      BetLinkMessages.appendMessage(activeId, user.id, text);
      render();
    });
  }
})();
