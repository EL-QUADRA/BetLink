/**
 * BetLink authentication against the Express API.
 * Universal user model — no renter/owner account types.
 *
 * Durable browser auth = HTTP-only cookie.
 * Optional in-memory JWT = current-tab Socket.IO/API Bearer fallback.
 */
(function (global) {
  "use strict";

  var bootPromise = null;

  function getSession() {
    var user = global.BetLinkApi.getStoredUser();
    if (!user) return null;
    return {
      userId: user.id,
      name: user.name,
      email: user.email,
      isAdmin: !!user.isAdmin,
      token: global.BetLinkApi.getToken() || null
    };
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function getCurrentUser() {
    return global.BetLinkApi.getStoredUser();
  }

  async function refreshMe() {
    try {
      var result = await global.BetLinkApi.get("/api/auth/me");
      global.BetLinkApi.setSession(
        result.data.token || global.BetLinkApi.getToken(),
        result.data.user
      );
      return result.data.user;
    } catch (error) {
      global.BetLinkApi.clearSession();
      return null;
    }
  }

  function ensureSession() {
    if (!bootPromise) {
      bootPromise = refreshMe().finally(function () {
        // Allow later forced refresh after login/logout.
      });
    }
    return bootPromise;
  }

  async function login(email, password) {
    try {
      var result = await global.BetLinkApi.post("/api/auth/login", {
        email: email,
        password: password
      });
      // Cookie is set by the server; keep JWT in memory for this tab only.
      global.BetLinkApi.setSession(result.data.token, result.data.user);
      bootPromise = Promise.resolve(result.data.user);
      return {
        ok: true,
        user: result.data.user,
        message: result.message || "Logged in successfully."
      };
    } catch (error) {
      return {
        ok: false,
        message: error.message || "Login failed."
      };
    }
  }

  async function register(details) {
    try {
      var result = await global.BetLinkApi.post("/api/auth/register", {
        name: details.name,
        email: details.email,
        phone: details.phone || "",
        password: details.password
      });
      global.BetLinkApi.setSession(result.data.token, result.data.user);
      bootPromise = Promise.resolve(result.data.user);
      return {
        ok: true,
        user: result.data.user,
        message: result.message || "Account created successfully."
      };
    } catch (error) {
      return {
        ok: false,
        message: error.message || "Registration failed."
      };
    }
  }

  async function updateProfile(updates) {
    try {
      var result = await global.BetLinkApi.put("/api/profile", updates);
      global.BetLinkApi.setSession(
        result.data.token || global.BetLinkApi.getToken(),
        result.data.user
      );
      return {
        ok: true,
        user: result.data.user,
        message: result.message || "Profile updated."
      };
    } catch (error) {
      return {
        ok: false,
        message: error.message || "Could not update profile."
      };
    }
  }

  async function logout() {
    try {
      await global.BetLinkApi.post("/api/auth/logout", {});
    } catch (error) {
      // Client still clears local session.
    }
    if (global.BetLinkRealtime && global.BetLinkRealtime.disconnect) {
      global.BetLinkRealtime.disconnect();
    }
    global.BetLinkApi.clearSession();
    bootPromise = Promise.resolve(null);
  }

  global.BetLinkAuth = {
    getSession: getSession,
    isLoggedIn: isLoggedIn,
    getCurrentUser: getCurrentUser,
    refreshMe: refreshMe,
    ensureSession: ensureSession,
    login: login,
    register: register,
    demoLogin: login,
    demoRegister: register,
    updateProfile: updateProfile,
    logout: logout,
    getAllUsers: function () {
      return [];
    }
  };
})(window);
