const { Server } = require("socket.io");
const { verifyToken } = require("../utils/tokens");
const { query } = require("../config/db");
const publicUser = require("../utils/publicUser");
const messageService = require("../services/messageService");
const env = require("../config/env");

const onlineUsers = new Map(); // userId -> Set(socketId)

function addOnline(userId, socketId) {
  const key = String(userId);
  if (!onlineUsers.has(key)) onlineUsers.set(key, new Set());
  onlineUsers.get(key).add(socketId);
}

function removeOnline(userId, socketId) {
  const key = String(userId);
  const set = onlineUsers.get(key);
  if (!set) return;
  set.delete(socketId);
  if (!set.size) onlineUsers.delete(key);
}

function isOnline(userId) {
  return onlineUsers.has(String(userId));
}

function conversationRoom(conversationId) {
  return `conversation:${conversationId}`;
}

function userRoom(userId) {
  return `user:${userId}`;
}

function tokenFromCookieHeader(cookieHeader) {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";").map((part) => part.trim());
  const match = parts.find((part) => part.startsWith(`${env.cookie.name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(env.cookie.name.length + 1));
}

async function authenticateSocket(socket) {
  // Prefer HTTP-only cookie (sent automatically with withCredentials).
  // Fall back to in-memory Bearer / handshake auth.token for the same browser tab.
  const token =
    tokenFromCookieHeader(socket.handshake.headers.cookie) ||
    socket.handshake.auth?.token ||
    (socket.handshake.headers.authorization || "").replace(/^Bearer\s+/i, "") ||
    null;

  if (!token) {
    throw new Error("Authentication required");
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    throw new Error("Unauthorized");
  }

  const rows = await query(
    "SELECT id, name, email, phone, is_admin, is_active, created_at FROM users WHERE id = :id LIMIT 1",
    { id: payload.sub }
  );
  if (!rows.length || !rows[0].is_active) {
    throw new Error("Unauthorized");
  }
  return publicUser(rows[0]);
}

function initSocket(httpServer) {
  const allowed =
    env.corsOrigin
      ? env.corsOrigin.split(",").map((value) => value.trim())
      : true;

  const io = new Server(httpServer, {
    cors: {
      origin: allowed,
      credentials: true
    },
    path: "/socket.io"
  });

  io.use(async (socket, next) => {
    try {
      socket.user = await authenticateSocket(socket);
      next();
    } catch (error) {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user.id;
    addOnline(userId, socket.id);
    socket.join(userRoom(userId));
    io.emit("presence:update", { userId, online: true });

    socket.on("conversation:join", async (payload, ack) => {
      try {
        const conversationId = Number(payload && payload.conversationId);
        await messageService.assertParticipant(conversationId, userId);
        socket.join(conversationRoom(conversationId));
        if (typeof ack === "function") ack({ ok: true });
      } catch (error) {
        if (typeof ack === "function") {
          ack({ ok: false, message: error.message || "Unable to join conversation" });
        }
      }
    });

    socket.on("conversation:leave", (payload) => {
      const conversationId = Number(payload && payload.conversationId);
      if (conversationId) socket.leave(conversationRoom(conversationId));
    });

    socket.on("message:send", async (payload, ack) => {
      try {
        const conversationId = Number(payload && payload.conversationId);
        const text = payload && payload.text;
        const result = await messageService.appendMessage(conversationId, userId, text);
        const event = {
          conversationId,
          message: result.message,
          conversation: {
            id: result.conversation.id,
            updatedAt: result.conversation.updatedAt,
            lastMessage: result.message,
            propertyTitle: result.conversation.propertyTitle
          }
        };
        io.to(conversationRoom(conversationId)).emit("message:new", event);
        result.conversation.participants.forEach((participantId) => {
          io.to(userRoom(participantId)).emit("conversation:updated", {
            conversationId,
            lastMessage: result.message,
            updatedAt: result.conversation.updatedAt
          });
        });
        if (typeof ack === "function") ack({ ok: true, message: result.message });
      } catch (error) {
        if (typeof ack === "function") {
          ack({ ok: false, message: error.message || "Could not send message" });
        }
      }
    });

    socket.on("message:read", async (payload, ack) => {
      try {
        const conversationId = Number(payload && payload.conversationId);
        const conversation = await messageService.markConversationRead(
          conversationId,
          userId
        );
        io.to(conversationRoom(conversationId)).emit("message:read", {
          conversationId,
          readerId: userId,
          readAt: new Date().toISOString()
        });
        if (typeof ack === "function") ack({ ok: true, conversation });
      } catch (error) {
        if (typeof ack === "function") {
          ack({ ok: false, message: error.message || "Could not mark as read" });
        }
      }
    });

    socket.on("typing:start", async (payload) => {
      try {
        const conversationId = Number(payload && payload.conversationId);
        await messageService.assertParticipant(conversationId, userId);
        socket.to(conversationRoom(conversationId)).emit("typing:update", {
          conversationId,
          userId,
          typing: true
        });
      } catch (error) {
        // Ignore unauthorized typing events.
      }
    });

    socket.on("typing:stop", async (payload) => {
      try {
        const conversationId = Number(payload && payload.conversationId);
        await messageService.assertParticipant(conversationId, userId);
        socket.to(conversationRoom(conversationId)).emit("typing:update", {
          conversationId,
          userId,
          typing: false
        });
      } catch (error) {
        // Ignore unauthorized typing events.
      }
    });

    socket.on("presence:query", (payload, ack) => {
      const ids = Array.isArray(payload && payload.userIds) ? payload.userIds : [];
      const statuses = {};
      ids.forEach((id) => {
        statuses[id] = isOnline(id);
      });
      if (typeof ack === "function") ack({ ok: true, statuses });
    });

    socket.on("disconnect", () => {
      removeOnline(userId, socket.id);
      if (!isOnline(userId)) {
        io.emit("presence:update", { userId, online: false });
      }
    });
  });

  return io;
}

module.exports = {
  initSocket,
  isOnline
};
