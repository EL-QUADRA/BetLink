const { query } = require("../config/db");
const ApiError = require("../utils/ApiError");

function orderedPair(a, b) {
  return a < b ? [a, b] : [b, a];
}

function mapMessage(row) {
  return {
    id: row.id,
    senderId: row.sender_id,
    text: row.body,
    createdAt: row.created_at,
    readAt: row.read_at || null
  };
}

function mapConversation(row, messages, extras) {
  extras = extras || {};
  return {
    id: row.id,
    propertyId: row.property_id,
    propertyTitle: row.property_title || null,
    participants: [row.user_one_id, row.user_two_id],
    participantNames: {
      [row.user_one_id]: row.user_one_name || null,
      [row.user_two_id]: row.user_two_name || null
    },
    updatedAt: row.updated_at,
    createdAt: row.created_at,
    messages: messages || [],
    lastMessage: extras.lastMessage || null,
    unreadCount: extras.unreadCount || 0
  };
}

async function getMessages(conversationId) {
  const rows = await query(
    `SELECT id, sender_id, body, created_at, read_at
     FROM messages
     WHERE conversation_id = :conversationId
     ORDER BY created_at ASC, id ASC`,
    { conversationId }
  );
  return rows.map(mapMessage);
}

async function getUnreadCount(conversationId, userId) {
  const rows = await query(
    `SELECT COUNT(*) AS total
     FROM messages
     WHERE conversation_id = :conversationId
       AND sender_id <> :userId
       AND read_at IS NULL`,
    { conversationId, userId }
  );
  return Number(rows[0].total || 0);
}

async function getLastMessage(conversationId) {
  const rows = await query(
    `SELECT id, sender_id, body, created_at, read_at
     FROM messages
     WHERE conversation_id = :conversationId
     ORDER BY created_at DESC, id DESC
     LIMIT 1`,
    { conversationId }
  );
  return rows.length ? mapMessage(rows[0]) : null;
}

async function listConversations(userId) {
  const rows = await query(
    `SELECT c.*, p.title AS property_title,
            u1.name AS user_one_name, u2.name AS user_two_name
     FROM conversations c
     LEFT JOIN properties p ON p.id = c.property_id
     INNER JOIN users u1 ON u1.id = c.user_one_id
     INNER JOIN users u2 ON u2.id = c.user_two_id
     WHERE c.user_one_id = :userId OR c.user_two_id = :userId
     ORDER BY c.updated_at DESC`,
    { userId }
  );

  const result = [];
  for (const row of rows) {
    const [lastMessage, unreadCount] = await Promise.all([
      getLastMessage(row.id),
      getUnreadCount(row.id, userId)
    ]);
    result.push(
      mapConversation(row, undefined, {
        lastMessage,
        unreadCount
      })
    );
  }
  return result;
}

async function assertParticipant(conversationId, userId) {
  const rows = await query(
    `SELECT c.*, p.title AS property_title,
            u1.name AS user_one_name, u2.name AS user_two_name
     FROM conversations c
     LEFT JOIN properties p ON p.id = c.property_id
     INNER JOIN users u1 ON u1.id = c.user_one_id
     INNER JOIN users u2 ON u2.id = c.user_two_id
     WHERE c.id = :id
     LIMIT 1`,
    { id: conversationId }
  );
  if (!rows.length) throw new ApiError(404, "Conversation not found");
  const row = rows[0];
  if (Number(row.user_one_id) !== Number(userId) && Number(row.user_two_id) !== Number(userId)) {
    throw new ApiError(403, "You are not part of this conversation");
  }
  return row;
}

async function getConversationForUser(conversationId, userId, { includeMessages } = {}) {
  const row = await assertParticipant(conversationId, userId);
  const messages =
    includeMessages === false ? undefined : await getMessages(conversationId);
  const [lastMessage, unreadCount] = await Promise.all([
    getLastMessage(conversationId),
    getUnreadCount(conversationId, userId)
  ]);
  return mapConversation(row, messages, { lastMessage, unreadCount });
}

function validateMessageText(text) {
  const body = String(text || "").trim();
  if (!body) throw new ApiError(400, "Message text is required");
  if (body.length > 4000) throw new ApiError(400, "Message is too long");
  return body;
}

async function insertMessage(conversationId, senderId, text) {
  const body = validateMessageText(text);
  const result = await query(
    `INSERT INTO messages (conversation_id, sender_id, body)
     VALUES (:conversationId, :senderId, :body)`,
    { conversationId, senderId, body }
  );
  await query("UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = :id", {
    id: conversationId
  });
  const rows = await query(
    `SELECT id, sender_id, body, created_at, read_at
     FROM messages WHERE id = :id LIMIT 1`,
    { id: result.insertId }
  );
  return mapMessage(rows[0]);
}

async function startOrContinue(senderId, { otherUserId, propertyId, text }) {
  const otherId = Number(otherUserId);
  if (!otherId || Number.isNaN(otherId)) {
    throw new ApiError(400, "otherUserId is required");
  }
  if (Number(senderId) === otherId) {
    throw new ApiError(400, "Cannot message yourself");
  }

  const [userOne, userTwo] = orderedPair(Number(senderId), otherId);
  const propId = propertyId ? Number(propertyId) : null;

  let rows = await query(
    `SELECT * FROM conversations
     WHERE user_one_id = :userOne
       AND user_two_id = :userTwo
       AND ((property_id IS NULL AND :propId IS NULL) OR property_id = :propId)
     LIMIT 1`,
    { userOne, userTwo, propId }
  );

  let conversationId;
  if (rows.length) {
    conversationId = rows[0].id;
  } else {
    const result = await query(
      `INSERT INTO conversations (property_id, user_one_id, user_two_id)
       VALUES (:propId, :userOne, :userTwo)`,
      { propId, userOne, userTwo }
    );
    conversationId = result.insertId;
  }

  const message = await insertMessage(conversationId, senderId, text);
  const conversation = await getConversationForUser(conversationId, senderId);
  return { conversation, message };
}

async function appendMessage(conversationId, senderId, text) {
  await assertParticipant(conversationId, senderId);
  const message = await insertMessage(conversationId, senderId, text);
  const conversation = await getConversationForUser(conversationId, senderId);
  return { conversation, message };
}

async function markConversationRead(conversationId, userId) {
  await assertParticipant(conversationId, userId);
  await query(
    `UPDATE messages
     SET read_at = CURRENT_TIMESTAMP
     WHERE conversation_id = :conversationId
       AND sender_id <> :userId
       AND read_at IS NULL`,
    { conversationId, userId }
  );
  return getConversationForUser(conversationId, userId);
}

module.exports = {
  listConversations,
  getConversationForUser,
  startOrContinue,
  appendMessage,
  markConversationRead,
  assertParticipant,
  validateMessageText,
  getUnreadCount
};
