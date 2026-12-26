-- =======================================================
-- VIT Campus Lost & Found Portal - Database Schema
-- Compatible with MySQL 8.0+ / MariaDB 10.4+
-- =======================================================

CREATE DATABASE IF NOT EXISTS `vit_lost_found` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `vit_lost_found`;

-- Disable foreign key checks during creation
SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------------------
-- 1. ROLES TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(50) NOT NULL UNIQUE,
    `description` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 2. USERS TABLE
-- Strict VIT Institutional Constraints
-- -------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `full_name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(150) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role_id` INT NOT NULL,
    `vit_id` VARCHAR(50) NOT NULL UNIQUE COMMENT 'VIT Registration No. (e.g. 21BCE1001) or Employee ID',
    `department` VARCHAR(100) NOT NULL COMMENT 'e.g. SCOPE, SENSE, SITE, Security Dept, Admin',
    `year_or_category` VARCHAR(50) NULL COMMENT 'e.g. 1st Year, 2nd Year, Senior Staff',
    `phone` VARCHAR(20) NULL COMMENT 'Private contact number - never shown publicly',
    `is_active` BOOLEAN DEFAULT TRUE,
    `is_verified` BOOLEAN DEFAULT FALSE,
    `avatar_url` VARCHAR(255) NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT,
    INDEX `idx_users_email` (`email`),
    INDEX `idx_users_vit_id` (`vit_id`),
    INDEX `idx_users_role` (`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 3. CATEGORIES TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(80) NOT NULL UNIQUE,
    `icon` VARCHAR(50) DEFAULT 'Package',
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 4. LOCATIONS TABLE (VIT Campus Buildings & Landmarks)
-- -------------------------------------------------------
DROP TABLE IF EXISTS `locations`;
CREATE TABLE `locations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL UNIQUE,
    `campus_zone` ENUM('Academic', 'Hostel_Men', 'Hostel_Women', 'Dining', 'Sports', 'Administrative', 'Outdoor') NOT NULL DEFAULT 'Academic',
    `description` VARCHAR(255) NULL,
    `is_active` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_locations_zone` (`campus_zone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 5. ITEMS TABLE (Lost & Found Core Entity)
-- -------------------------------------------------------
DROP TABLE IF EXISTS `items`;
CREATE TABLE `items` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(150) NOT NULL,
    `item_type` ENUM('LOST', 'FOUND') NOT NULL,
    `category_id` INT NOT NULL,
    `location_id` INT NOT NULL,
    `specific_location` VARCHAR(200) NULL COMMENT 'e.g. SJT 4th floor Lab 412 or Bench near TT',
    `description` TEXT NOT NULL,
    `event_date` DATE NOT NULL COMMENT 'Date when item was lost or found',
    `event_time` VARCHAR(30) NULL COMMENT 'Approximate time e.g. 02:30 PM or Morning Lab Slot',
    `status` ENUM('ACTIVE', 'CLAIM_REQUESTED', 'CLAIM_APPROVED', 'RECOVERY_IN_PROGRESS', 'RECOVERED', 'CLOSED', 'REJECTED') NOT NULL DEFAULT 'ACTIVE',
    `storage_custody` ENUM('SAFELY_WITH_ME', 'SECURITY_OFFICE', 'DEPARTMENT_OFFICE', 'CENTRAL_LIBRARY', 'OTHER') DEFAULT 'SAFELY_WITH_ME',
    `custody_details` VARCHAR(255) NULL COMMENT 'Exact physical storage locker or desk reference',
    `identifying_notes` TEXT NULL COMMENT 'Private verification cues (e.g. engraving, sticker, scratch)',
    `reporter_id` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_items_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_items_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `fk_items_reporter` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_items_type` (`item_type`),
    INDEX `idx_items_status` (`status`),
    INDEX `idx_items_category` (`category_id`),
    INDEX `idx_items_location` (`location_id`),
    INDEX `idx_items_event_date` (`event_date`),
    INDEX `idx_items_reporter` (`reporter_id`),
    INDEX `idx_items_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 6. ITEM IMAGES TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `item_images`;
CREATE TABLE `item_images` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `item_id` INT NOT NULL,
    `image_url` VARCHAR(255) NOT NULL,
    `is_primary` BOOLEAN DEFAULT TRUE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_images_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
    INDEX `idx_images_item` (`item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 7. CONTACT REQUESTS TABLE (Privacy-Preserving Claims)
-- -------------------------------------------------------
DROP TABLE IF EXISTS `contact_requests`;
CREATE TABLE `contact_requests` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `item_id` INT NOT NULL,
    `requester_id` INT NOT NULL,
    `reporter_id` INT NOT NULL,
    `verification_message` TEXT NOT NULL COMMENT 'Requester details proof: serial number, lock screen wallpaper, specific contents',
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    `response_notes` TEXT NULL COMMENT 'Optional notes from reporter upon approval/rejection',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `reviewed_at` TIMESTAMP NULL DEFAULT NULL,
    CONSTRAINT `fk_cr_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cr_requester` FOREIGN KEY (`requester_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_cr_reporter` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    UNIQUE KEY `uk_item_requester` (`item_id`, `requester_id`),
    INDEX `idx_cr_item` (`item_id`),
    INDEX `idx_cr_requester` (`requester_id`),
    INDEX `idx_cr_reporter` (`reporter_id`),
    INDEX `idx_cr_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 8. NOTIFICATIONS TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NOT NULL,
    `type` ENUM('CONTACT_REQUEST', 'CLAIM_APPROVED', 'CLAIM_REJECTED', 'POSSIBLE_MATCH', 'RECOVERED', 'CUSTODY_UPDATE', 'SYSTEM') NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `message` TEXT NOT NULL,
    `link_url` VARCHAR(255) NULL,
    `is_read` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_notifications_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    INDEX `idx_notifications_user` (`user_id`),
    INDEX `idx_notifications_is_read` (`is_read`),
    INDEX `idx_notifications_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 9. CUSTODY LOGS TABLE (Security Custody Tracking)
-- -------------------------------------------------------
DROP TABLE IF EXISTS `custody_logs`;
CREATE TABLE `custody_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `item_id` INT NOT NULL,
    `handled_by` INT NOT NULL,
    `previous_custody` VARCHAR(100) NULL,
    `new_custody` VARCHAR(100) NOT NULL,
    `remarks` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_custody_item` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE,
    CONSTRAINT `fk_custody_user` FOREIGN KEY (`handled_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT,
    INDEX `idx_custody_item` (`item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 10. AUDIT LOGS TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE `audit_logs` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT NULL,
    `action` VARCHAR(80) NOT NULL,
    `entity_type` VARCHAR(50) NOT NULL,
    `entity_id` INT NULL,
    `ip_address` VARCHAR(50) NULL,
    `details` TEXT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
    INDEX `idx_audit_action` (`action`),
    INDEX `idx_audit_entity` (`entity_type`, `entity_id`),
    INDEX `idx_audit_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -------------------------------------------------------
-- 11. OTP VERIFICATIONS TABLE
-- -------------------------------------------------------
DROP TABLE IF EXISTS `otp_verifications`;
CREATE TABLE `otp_verifications` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(150) NOT NULL,
    `otp_code` VARCHAR(10) NOT NULL,
    `purpose` ENUM('REGISTRATION', 'PASSWORD_RESET') NOT NULL DEFAULT 'REGISTRATION',
    `expires_at` TIMESTAMP NOT NULL,
    `is_consumed` BOOLEAN DEFAULT FALSE,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_otp_lookup` (`email`, `otp_code`, `purpose`, `is_consumed`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;
