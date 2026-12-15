/**
 * Demo session only. No real authentication or password storage.
 * Every signed-in person is a regular user with the same experience.
 */
(function (global) {
  "use strict";

  var Storage = global.BetLinkStorage;

  function getSeedUsers() {
    return (global.BetLinkData && global.BetLinkData.users) || [];
  }

  function getAllUsers() {
    var custom = Storage.readJson(Storage.KEYS.users, []);
    var byId = {};
    getSeedUsers().forEach(function (user) {
      byId[user.id] = Object.assign({}, user);
    });
    custom.forEach(function (user) {
      byId[user.id] = Object.assign({}, user);
    });

    var profile = Storage.readJson(Storage.KEYS.profile, null);
    if (profile && profile.id && byId[profile.id]) {
      byId[profile.id] = Object.assign({}, byId[profile.id], profile);
    }

    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function findUserByEmail(email) {
    var normalized = String(email || "").trim().toLowerCase();
    return getAllUsers().find(function (user) {
      return String(user.email || "").toLowerCase() === normalized;
    }) || null;
  }

  function getSession() {
    return Storage.readJson(Storage.KEYS.session, null);
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function getCurrentUser() {
    var session = getSession();
    if (!session || !session.userId) return null;

    var users = getAllUsers();
    var user = users.find(function (item) {
      return item.id === session.userId;
    });

    if (!user) return null;

    var profile = Storage.readJson(Storage.KEYS.profile, null);
    if (profile && profile.id === user.id) {
      return Object.assign({}, user, profile);
    }

    return user;
  }

  function setSession(user) {
    Storage.writeJson(Storage.KEYS.session, {
      userId: user.id,
      name: user.name,
      email: user.email,
      startedAt: new Date().toISOString(),
      demo: true
    });
  }

  function clearSession() {
    localStorage.removeItem(Storage.KEYS.session);
  }

  /**
   * Demo login: match a known sample/custom email.
   * Password is validated for presence only and never stored.
   */
  function demoLogin(email, password) {
    if (!email || !String(email).trim()) {
      return { ok: false, message: "Please enter your email." };
    }
    if (!password) {
      return { ok: false, message: "Please enter a password." };
    }

    var user = findUserByEmail(email);
    if (!user) {
      return {
        ok: false,
        message: "No demo account found for that email. Try a sample email or sign up."
      };
    }

    setSession(user);
    return {
      ok: true,
      user: user,
      message: "Demo sign-in successful. This is a front-end prototype only."
    };
  }

  /**
   * Demo registration creates a local user record (no password saved).
   */
  function demoRegister(details) {
    var name = String(details.name || "").trim();
    var email = String(details.email || "").trim().toLowerCase();
    var phone = String(details.phone || "").trim();

    if (!name) return { ok: false, message: "Please enter your name." };
    if (!email) return { ok: false, message: "Please enter your email." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: "Please enter a valid email address." };
    }
    if (findUserByEmail(email)) {
      return { ok: false, message: "That email is already used in this demo. Try logging in." };
    }

    var custom = Storage.readJson(Storage.KEYS.users, []);
    var user = {
      id: "u" + Date.now(),
      name: name,
      email: email,
      phone: phone,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    custom.push(user);
    Storage.writeJson(Storage.KEYS.users, custom);
    setSession(user);

    return {
      ok: true,
      user: user,
      message: "Demo account created locally in this browser. No real account was registered."
    };
  }

  function updateProfile(updates) {
    var current = getCurrentUser();
    if (!current) {
      return { ok: false, message: "Please log in to update your profile." };
    }

    var next = Object.assign({}, current, {
      name: String(updates.name || current.name).trim(),
      email: String(updates.email || current.email).trim().toLowerCase(),
      phone: String(updates.phone || "").trim()
    });

    if (!next.name) return { ok: false, message: "Name is required." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) {
      return { ok: false, message: "Please enter a valid email address." };
    }

    var existing = findUserByEmail(next.email);
    if (existing && existing.id !== current.id) {
      return { ok: false, message: "That email belongs to another demo user." };
    }

    Storage.writeJson(Storage.KEYS.profile, {
      id: current.id,
      name: next.name,
      email: next.email,
      phone: next.phone
    });

    setSession(next);

    var custom = Storage.readJson(Storage.KEYS.users, []);
    var found = false;
    custom = custom.map(function (user) {
      if (user.id === current.id) {
        found = true;
        return Object.assign({}, user, next);
      }
      return user;
    });
    if (!found && String(current.id).indexOf("u") === 0 && Number(String(current.id).slice(1)) > 1000) {
      custom.push(Object.assign({}, next));
    }
    Storage.writeJson(Storage.KEYS.users, custom);

    return {
      ok: true,
      user: next,
      message: "Profile updated in this browser only."
    };
  }

  function logout() {
    clearSession();
  }

  global.BetLinkAuth = {
    getAllUsers: getAllUsers,
    findUserByEmail: findUserByEmail,
    getSession: getSession,
    isLoggedIn: isLoggedIn,
    getCurrentUser: getCurrentUser,
    demoLogin: demoLogin,
    demoRegister: demoRegister,
    updateProfile: updateProfile,
    logout: logout
  };
})(window);
