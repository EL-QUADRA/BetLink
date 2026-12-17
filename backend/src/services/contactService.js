const { query } = require("../config/db");

async function createContactMessage({ name, email, subject, message }) {
  const result = await query(
    `INSERT INTO contact_messages (name, email, subject, message)
     VALUES (:name, :email, :subject, :message)`,
    {
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      subject: String(subject).trim(),
      message: String(message).trim()
    }
  );

  return {
    id: result.insertId,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    subject: String(subject).trim(),
    message: String(message).trim()
  };
}

async function listContactMessages() {
  return query(
    `SELECT id, name, email, subject, message, created_at AS createdAt
     FROM contact_messages
     ORDER BY created_at DESC`
  );
}

module.exports = {
  createContactMessage,
  listContactMessages
};
