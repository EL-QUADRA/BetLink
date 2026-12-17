/**
 * localStorage helpers for BetLink client preferences and UI cache.
 * Never stores passwords or sensitive credentials.
 */
(function (global) {
  "use strict";

  var KEYS = {
    session: "betlink_session",
    favorites: "betlink_favorites",
    customProperties: "betlink_custom_properties",
    propertyOverrides: "betlink_property_overrides",
    deletedPropertyIds: "betlink_deleted_property_ids",
    requests: "betlink_requests",
    conversations: "betlink_conversations",
    users: "betlink_users",
    profile: "betlink_profile"
  };

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function imagePath(fileName, fromPages) {
    var value = String(fileName || "");
    if (!value) {
      var prefix = fromPages ? "../images/" : "images/";
      return prefix + "living-room.jpg";
    }
    if (/^https?:\/\//i.test(value) || value.indexOf("//") === 0) {
      return value;
    }
    if (value.charAt(0) === "/") {
      return value;
    }
    var prefix = fromPages ? "../images/" : "images/";
    return prefix + value;
  }

  function pagePath(fileName, fromPages) {
    if (fromPages) return fileName;
    return "pages/" + fileName;
  }

  function homePath(fromPages) {
    return fromPages ? "../index.html" : "index.html";
  }

  function isPagesContext() {
    return /\/pages\//i.test(window.location.pathname) ||
      /\\pages\\/i.test(window.location.pathname);
  }

  global.BetLinkStorage = {
    KEYS: KEYS,
    readJson: readJson,
    writeJson: writeJson,
    imagePath: imagePath,
    pagePath: pagePath,
    homePath: homePath,
    isPagesContext: isPagesContext
  };
})(window);
