-- Run these statements to create the database and tables.
-- Adjust user/password or run as a privileged user.

CREATE DATABASE IF NOT EXISTS `apikeys` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `apikeys`;

CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `first_name` VARCHAR(191) NOT NULL,
  `last_name` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `api_key` VARCHAR(191) NOT NULL UNIQUE,
  `created_at` DATETIME NOT NULL
);
