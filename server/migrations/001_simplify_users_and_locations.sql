-- ==========================================================
-- Migration 001: Simplify Users Table and Standardize Campus Locations
-- ==========================================================

USE `vit_lost_found`;

-- 1. Modify users table to make academic fields optional
ALTER TABLE `users` 
  MODIFY COLUMN `vit_id` VARCHAR(50) NULL DEFAULT NULL,
  MODIFY COLUMN `department` VARCHAR(100) NULL DEFAULT NULL,
  MODIFY COLUMN `year_or_category` VARCHAR(50) NULL DEFAULT NULL,
  MODIFY COLUMN `phone` VARCHAR(20) NULL DEFAULT NULL;

-- 2. Enhance otp_verifications for secure hashing and rate-limiting
ALTER TABLE `otp_verifications`
  ADD COLUMN `attempts` INT DEFAULT 0 AFTER `is_consumed`,
  ADD COLUMN `otp_hash` VARCHAR(255) NULL AFTER `otp_code`;

-- 3. Standardize locations to the exact 10 required VIT campus spots
-- Disable foreign key checks during location updates
SET FOREIGN_KEY_CHECKS = 0;

-- Ensure items reference valid location IDs before replacing
-- Truncate and replace locations with the exact 10 standard spots
TRUNCATE TABLE `locations`;
INSERT INTO `locations` (`id`, `name`, `campus_zone`, `description`, `is_active`) VALUES
(1, 'SJT', 'Academic', 'Silver Jubilee Tower - Academic Complex & Computing Labs', 1),
(2, 'TT', 'Academic', 'Technology Tower - Electronics & Engineering Labs', 1),
(3, 'PRP', 'Academic', 'PRP Block - Lecture Halls & Laboratories', 1),
(4, 'SMV', 'Academic', 'Sir M. Visvesvaraya Block - Mechanical & Civil Engineering', 1),
(5, 'MB', 'Administrative', 'Main Building - Administrative Offices & Admissions', 1),
(6, 'MGB', 'Academic', 'Mahatma Gandhi Block - Academic Classrooms', 1),
(7, 'Ladies Hostel', 'Hostel_Women', 'Ladies Hostel Blocks - Residential Complex & Mess Halls', 1),
(8, 'Gents Hostel', 'Hostel_Men', 'Gents Hostel Blocks - Residential Complex & Mess Halls', 1),
(9, 'Foodys', 'Dining', 'Foodys Central Promenade, Cafes & Juice Bars', 1),
(10, 'Pathway', 'Outdoor', 'Campus Walkways, Promenades & Inter-block Pathways', 1);

-- Re-assign any items with location_id > 10 to a valid location (e.g. 1 SJT or 5 MB)
UPDATE `items` SET `location_id` = 1 WHERE `location_id` NOT IN (1,2,3,4,5,6,7,8,9,10);

SET FOREIGN_KEY_CHECKS = 1;
