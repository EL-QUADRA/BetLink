-- WARNING: DESTRUCTIVE RESET
-- This file DROPS all BetLink tables and deletes all data in database `betlink`.
-- Only run this when you intentionally want a clean database.
--
-- After running this file, import schema.sql, then run:
--   CONFIRM_SEED=YES npm run seed

CREATE DATABASE IF NOT EXISTS betlink
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE betlink;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS rental_requests;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS property_amenities;
DROP TABLE IF EXISTS property_images;
DROP TABLE IF EXISTS properties;
DROP TABLE IF EXISTS contact_messages;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;
