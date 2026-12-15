/**
 * Convenience loader note:
 * Pages should include data + shared scripts in this order:
 * storage, data files, auth, properties-store, favorites, requests-store,
 * messages-store, validation, cards, nav, then page script.
 */
(function (global) {
  "use strict";

  global.BetLink = global.BetLink || {};

  global.BetLink.getQueryParam = function (name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  };

  global.BetLink.formatDate = function (value) {
    if (!value) return "";
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };
})(window);
