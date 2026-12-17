/**
 * Socket.IO client helper for BetLink messaging.
 *
 * Auth sources (server accepts either):
 * 1. HTTP-only auth cookie (preferred) via withCredentials
 * 2. In-memory JWT from BetLinkApi.getToken() for the current tab
 */
(function (global) {
  "use strict";

  var socket = null;
  var listeners = [];

  function ensureScript() {
    return new Promise(function (resolve, reject) {
      if (global.io) {
        resolve();
        return;
      }
      var existing = document.querySelector('script[data-betlink-socket]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(); });
        existing.addEventListener("error", reject);
        return;
      }
      var script = document.createElement("script");
      script.src = "/socket.io/socket.io.js";
      script.async = true;
      script.setAttribute("data-betlink-socket", "1");
      script.onload = function () { resolve(); };
      script.onerror = function () {
        reject(new Error("Could not load realtime client"));
      };
      document.head.appendChild(script);
    });
  }

  async function connect() {
    if (socket && socket.connected) return socket;
    await ensureScript();

    var auth = {};
    var token = global.BetLinkApi && global.BetLinkApi.getToken();
    if (token) auth.token = token;

    socket = global.io({
      path: "/socket.io",
      auth: auth,
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
      reconnectionDelayMax: 5000
    });

    listeners.forEach(function (entry) {
      socket.on(entry.event, entry.handler);
    });

    return socket;
  }

  function on(event, handler) {
    listeners.push({ event: event, handler: handler });
    if (socket) socket.on(event, handler);
  }

  function off(event, handler) {
    listeners = listeners.filter(function (entry) {
      return !(entry.event === event && entry.handler === handler);
    });
    if (socket) socket.off(event, handler);
  }

  function emit(event, payload) {
    return new Promise(function (resolve) {
      if (!socket || !socket.connected) {
        resolve({ ok: false, message: "Not connected" });
        return;
      }
      socket.emit(event, payload, function (ack) {
        resolve(ack || { ok: true });
      });
    });
  }

  function disconnect() {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  }

  function getSocket() {
    return socket;
  }

  global.BetLinkRealtime = {
    connect: connect,
    on: on,
    off: off,
    emit: emit,
    disconnect: disconnect,
    getSocket: getSocket
  };
})(window);
