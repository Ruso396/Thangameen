-- Run this in phpMyAdmin if admin login shows "Invalid credentials"
-- Password: Admin@123

USE thangameen;

UPDATE admins
SET password_hash = '$2y$10$0GQkykdgPwc.ipDul9O6y.oBYScGbXO8QXCGZ5Suw7RVNVmneipEe'
WHERE email = 'admin@thangameen.com';
