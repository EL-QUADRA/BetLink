/**
 * BetLink API client.
 *
 * Auth strategy:
 * - HTTP-only cookie is the durable browser session (credentials: same-origin).
 * - JWT from login/register is kept in memory only for the current tab (Socket.IO fallback).
 * - User profile (non-secret) is cached in localStorage for UI rendering.
 * - Legacy localStorage JWT keys are cleared and never reused.
 */
(function (global) {
  "use strict";

  var TOKEN_KEY = "betlink_token";
  var USER_KEY = "betlink_user";
  var memoryToken = null;

  // Migrate away from any previously persisted JWT.
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    // Ignore storage access issues.
  }

  function apiBase() {
    if (global.BETLINK_API_BASE) return global.BETLINK_API_BASE.replace(/\/$/, "");
    return "";
  }

  function getToken() {
    return memoryToken;
  }

  function setSession(token, user) {
    if (token) memoryToken = token;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (error) {
      // Ignore.
    }
    if (user) {
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch (error) {
        // Ignore.
      }
    }
  }

  function clearSession() {
    memoryToken = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem("betlink_session");
    } catch (error) {
      // Ignore.
    }
  }

  function getStoredUser() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  async function request(path, options) {
    options = options || {};
    var headers = Object.assign(
      { Accept: "application/json" },
      options.headers || {}
    );

    if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(options.body);
    }

    var token = getToken();
    if (token) headers.Authorization = "Bearer " + token;

    var response = await fetch(
      apiBase() + path,
      Object.assign({ credentials: "same-origin" }, options, { headers: headers })
    );
    var payload = null;
    var text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = { success: false, message: text };
      }
    }

    if (!response.ok) {
      var message =
        (payload && payload.message) ||
        "Request failed (" + response.status + ")";
      var error = new Error(message);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  async function upload(path, formData) {
    var headers = { Accept: "application/json" };
    var token = getToken();
    if (token) headers.Authorization = "Bearer " + token;

    var response = await fetch(apiBase() + path, {
      method: "POST",
      credentials: "same-origin",
      headers: headers,
      body: formData
    });

    var payload = null;
    var text = await response.text();
    if (text) {
      try {
        payload = JSON.parse(text);
      } catch (error) {
        payload = { success: false, message: text };
      }
    }

    if (!response.ok) {
      var message =
        (payload && payload.message) ||
        "Upload failed (" + response.status + ")";
      var error = new Error(message);
      error.status = response.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  global.BetLinkApi = {
    TOKEN_KEY: TOKEN_KEY,
    USER_KEY: USER_KEY,
    getToken: getToken,
    setSession: setSession,
    clearSession: clearSession,
    getStoredUser: getStoredUser,
    request: request,
    upload: upload,
    get: function (path) {
      return request(path, { method: "GET" });
    },
    post: function (path, body) {
      return request(path, { method: "POST", body: body });
    },
    put: function (path, body) {
      return request(path, { method: "PUT", body: body });
    },
    patch: function (path, body) {
      return request(path, { method: "PATCH", body: body });
    },
    del: function (path) {
      return request(path, { method: "DELETE" });
    }
  };
})(window);
