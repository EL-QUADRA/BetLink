-- Non-destructive messaging upgrades for real-time features.
-- Safe to re-run: checks are handled by the migrate script.

ALTER TABLE messages
  ADD COLUMN read_at TIMESTAMP NULL DEFAULT NULL AFTER body;

CREATE INDEX idx_messages_read_at ON messages (conversation_id, read_at);
