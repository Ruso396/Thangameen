-- ThangaMeen Digital Gold & Silver Platform
-- MySQL 8.0+ | All monetary/weight values use DECIMAL(18,8)

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS thangameen
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE thangameen;

-- --------------------------------------------------------
-- Users
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  mobile VARCHAR(15) NOT NULL,
  email VARCHAR(180) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  gold_grams DECIMAL(18,8) NOT NULL DEFAULT 0.00000000,
  silver_grams DECIMAL(18,8) NOT NULL DEFAULT 0.00000000,
  total_invested DECIMAL(18,8) NOT NULL DEFAULT 0.00000000,
  referral_code VARCHAR(20) NULL,
  referred_by INT UNSIGNED NULL,
  kyc_status ENUM('pending','submitted','approved','rejected') NOT NULL DEFAULT 'pending',
  status ENUM('active','suspended','deleted') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_users_mobile (mobile),
  UNIQUE KEY uk_users_email (email),
  UNIQUE KEY uk_users_referral (referral_code),
  KEY idx_users_referred_by (referred_by),
  CONSTRAINT fk_users_referred_by FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Admins
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('super_admin','staff_admin') NOT NULL DEFAULT 'staff_admin',
  status ENUM('active','inactive') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_admins_email (email)
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Gold rates (per carat, per gram)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS gold_rates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  carat ENUM('18','22','24') NOT NULL,
  price_per_gram DECIMAL(18,8) NOT NULL,
  updated_by INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_gold_rates_carat_created (carat, created_at DESC),
  CONSTRAINT fk_gold_rates_admin FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Silver rates
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS silver_rates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  price_per_gram DECIMAL(18,8) NOT NULL,
  updated_by INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_silver_rates_created (created_at DESC),
  CONSTRAINT fk_silver_rates_admin FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Transactions
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  type ENUM('gold','silver') NOT NULL,
  amount DECIMAL(18,8) NOT NULL,
  rate DECIMAL(18,8) NOT NULL,
  grams DECIMAL(18,8) NOT NULL,
  status ENUM('pending','completed','failed') NOT NULL DEFAULT 'completed',
  carat ENUM('18','22','24') NULL COMMENT 'Gold only',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_transactions_user (user_id),
  KEY idx_transactions_type (type),
  KEY idx_transactions_created (created_at),
  CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- OTP (forgot password, verification)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS otp_tokens (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  identifier VARCHAR(180) NOT NULL COMMENT 'mobile or email',
  otp_hash VARCHAR(255) NOT NULL,
  purpose ENUM('forgot_password','verify_mobile') NOT NULL DEFAULT 'forgot_password',
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_otp_identifier (identifier, purpose)
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Notifications
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('gold_rate','silver_rate','offer','announcement','general') NOT NULL DEFAULT 'general',
  sent_by INT UNSIGNED NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_admin FOREIGN KEY (sent_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  notification_id INT UNSIGNED NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  read_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_user_notifications_user (user_id),
  CONSTRAINT fk_user_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_user_notifications_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- KYC
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS kyc_documents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  aadhaar_path VARCHAR(500) NULL,
  pan_path VARCHAR(500) NULL,
  status ENUM('pending','submitted','approved','rejected') NOT NULL DEFAULT 'pending',
  admin_notes TEXT NULL,
  reviewed_by INT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_kyc_user (user_id),
  CONSTRAINT fk_kyc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_kyc_admin FOREIGN KEY (reviewed_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Referrals
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS referrals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  referrer_id INT UNSIGNED NOT NULL,
  referred_id INT UNSIGNED NOT NULL,
  bonus_gold_grams DECIMAL(18,8) NOT NULL DEFAULT 0.00000000,
  status ENUM('pending','credited','cancelled') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_referrals_referred (referred_id),
  CONSTRAINT fk_referrals_referrer FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_referrals_referred FOREIGN KEY (referred_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Platform settings
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform_settings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(100) NOT NULL,
  setting_value TEXT NOT NULL,
  updated_by INT UNSIGNED NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_settings_key (setting_key),
  CONSTRAINT fk_settings_admin FOREIGN KEY (updated_by) REFERENCES admins(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- --------------------------------------------------------
-- Seed: default admin — run: php scripts/setup_admin.php admin@thangameen.com Admin@123
-- --------------------------------------------------------
INSERT INTO admins (name, email, password_hash, role) VALUES
('Super Admin', 'admin@thangameen.com', '$2y$10$0GQkykdgPwc.ipDul9O6y.oBYScGbXO8QXCGZ5Suw7RVNVmneipEe', 'super_admin')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);

-- Seed: initial gold rates
INSERT INTO gold_rates (carat, price_per_gram) VALUES
('22', 14500.00000000),
('24', 15225.00000000),
('18', 11895.00000000);

-- Seed: initial silver rate
INSERT INTO silver_rates (price_per_gram) VALUES (120.00000000);

-- Seed: platform settings
INSERT INTO platform_settings (setting_key, setting_value) VALUES
('default_gold_carat', '22'),
('referral_bonus_grams', '0.00100000'),
('app_name', 'ThangaMeen')
ON DUPLICATE KEY UPDATE setting_key = setting_key;

SET FOREIGN_KEY_CHECKS = 1;
