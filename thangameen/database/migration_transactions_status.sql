-- Run if transactions table already exists without status column
USE thangameen;

ALTER TABLE transactions
  ADD COLUMN IF NOT EXISTS status ENUM('pending','completed','failed') NOT NULL DEFAULT 'completed' AFTER grams;
