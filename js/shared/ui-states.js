/**
 * Shared loading / empty / error UI for BetLink pages.
 */
(function (global) {
  "use strict";

  var ICONS = {
    search:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="28" cy="28" r="14" fill="none" stroke="currentColor" stroke-width="3"/><path d="M40 40l14 14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    heart:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 52S12 40 12 26a10 10 0 0 1 20-2 10 10 0 0 1 20 2c0 14-20 26-20 26z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
    home:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M10 28L32 10l22 18v24H38V36H26v16H10V28z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
    inbox:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 20h48v28H8V20zm0 10l24 14 24-14" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
    chat:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M12 14h40v28H28l-10 8v-8H12V14z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
    users:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="22" r="8" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="44" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M10 48c2-8 10-12 14-12s12 4 14 12M36 48c1-5 5-8 8-8s7 3 8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    shield:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8l22 8v14c0 14-10 24-22 28C20 54 10 44 10 30V16l22-8z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
    alert:
      '<svg class="empty-state-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 10L56 52H8L32 10z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M32 26v14M32 46h.01" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loading(message) {
    return (
      '<div class="loading-state" role="status" aria-live="polite">' +
      '<span class="loading-spinner" aria-hidden="true"></span>' +
      "<p>" +
      escapeHtml(message || "Loading…") +
      "</p></div>"
    );
  }

  function empty(options) {
    options = options || {};
    var icon = ICONS[options.icon] || ICONS.inbox;
    var html =
      '<div class="empty-state' +
      (options.wide ? " empty-state--wide" : "") +
      '">' +
      icon +
      "<h2>" +
      escapeHtml(options.title || "Nothing here yet") +
      "</h2>" +
      "<p>" +
      escapeHtml(options.message || "") +
      "</p>";

    if (options.actionHref && options.actionLabel) {
      html +=
        '<a class="btn btn-primary" href="' +
        escapeHtml(options.actionHref) +
        '">' +
        escapeHtml(options.actionLabel) +
        "</a>";
    }

    html += "</div>";
    return html;
  }

  function error(options) {
    options = options || {};
    return (
      '<div class="empty-state empty-state--error" role="alert">' +
      ICONS.alert +
      "<h2>" +
      escapeHtml(options.title || "Something went wrong") +
      "</h2>" +
      "<p>" +
      escapeHtml(options.message || "Please try again.") +
      "</p>" +
      (options.actionHref && options.actionLabel
        ? '<a class="btn btn-secondary" href="' +
          escapeHtml(options.actionHref) +
          '">' +
          escapeHtml(options.actionLabel) +
          "</a>"
        : "") +
      "</div>"
    );
  }

  global.BetLinkUI = {
    loading: loading,
    empty: empty,
    error: error,
    escapeHtml: escapeHtml
  };
})(window);
