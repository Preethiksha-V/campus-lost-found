-- =======================================================
-- VIT Campus Lost & Found Portal - Comprehensive Seed Data
-- Default test account credentials:
-- Student 1: 21bce1001@vitstudent.ac.in / Password@123
-- Student 2: 22bce2045@vitstudent.ac.in / Password@123
-- Faculty:   rajesh.kumar@vit.ac.in    / Password@123
-- Security:  security.ramesh@vit.ac.in / Password@123
-- Admin:     admin.portal@vit.ac.in    / Password@123
-- =======================================================

USE `vit_lost_found`;

SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------------------
-- ROLES
-- -------------------------------------------------------
TRUNCATE TABLE `roles`;
INSERT INTO `roles` (`id`, `name`, `description`) VALUES
(1, 'STUDENT', 'Enrolled undergraduate or postgraduate student at VIT'),
(2, 'FACULTY', 'Academic faculty member or research scholar at VIT'),
(3, 'SECURITY_STAFF', 'Authorized campus security personnel managing item custody & releases'),
(4, 'ADMIN', 'System administrator with oversight, user management, and audit inspection');

-- -------------------------------------------------------
-- CATEGORIES
-- -------------------------------------------------------
TRUNCATE TABLE `categories`;
INSERT INTO `categories` (`id`, `name`, `icon`, `description`) VALUES
(1, 'Electronics & Gadgets', 'Laptop', 'Laptops, smartphones, smartwatches, chargers, headphones, pendrives, calculators'),
(2, 'Wallets & Purses', 'Wallet', 'Wallets, coin purses, money clips, cardholders'),
(3, 'ID Cards & Access Badges', 'CreditCard', 'VIT Student ID cards, hostel mess cards, library cards, RFID tags'),
(4, 'Keys & Keychains', 'Key', 'Room keys, motorbike keys, cycle keys, locker keys'),
(5, 'Books & Stationery', 'BookOpen', 'Textbooks, lab records, engineering drawing sheets, scientific notebooks'),
(6, 'Bottles & Flasks', 'CupSoda', 'Insulated bottles, sippers, thermos flasks'),
(7, 'Bags & Backpacks', 'Briefcase', 'Laptop bags, gym duffels, side bags, pouches'),
(8, 'Documents & Files', 'FileText', 'Official marksheets, hall tickets, government IDs, project reports'),
(9, 'Clothing & Accessories', 'Watch', 'Spectacles, sunglasses, wristwatches, umbrellas, caps, jackets'),
(10, 'Others & Miscellaneous', 'Package', 'Miscellaneous campus personal belongings');

-- -------------------------------------------------------
-- LOCATIONS (VIT Campus Landmarks)
-- -------------------------------------------------------
TRUNCATE TABLE `locations`;
INSERT INTO `locations` (`id`, `name`, `campus_zone`, `description`) VALUES
(1, 'Silver Jubilee Tower (SJT)', 'Academic', 'SCOPE & SITE laboratories, smart lecture halls, seminar halls'),
(2, 'Technology Tower (TT)', 'Academic', 'SENSE & SELECT labs, amphitheater, CAD laboratories'),
(3, 'Periyar EVR Central Library', 'Academic', 'Multi-floor central library, digital reading rooms, quiet zones'),
(4, 'M. Visvesvaraya Block (SMV)', 'Academic', 'Mechanical & civil engineering workshop block'),
(5, 'GD Naidu Block (GDN)', 'Academic', 'Physics, chemistry and biotechnology research laboratories'),
(6, 'Main Building (MB)', 'Administrative', 'Administrative offices, Registrar office, Admission center'),
(7, 'Foodys & Gazebo Courtyard', 'Dining', 'Campus food court, juice counters, central seating promenade'),
(8, 'Central Security Office (Main Gate)', 'Administrative', 'Campus Main Entrance Security Control Room & Custody Locker'),
(9, 'Outdoor Sports Stadium & Gym', 'Sports', 'Running track, tennis courts, basketball court, indoor gymnasium'),
(10, 'Men\'s Hostel Block D', 'Hostel_Men', 'Undergraduate boys hostel block, common room, study hall'),
(11, 'Women\'s Hostel Block E', 'Hostel_Women', 'Girls hostel complex, mess hall, recreation lobby'),
(12, 'Dr. B.R. Ambedkar Auditorium', 'Administrative', 'Large campus event hall and conference venue');

-- -------------------------------------------------------
-- USERS
-- Password hash for 'Password@123'
-- -------------------------------------------------------
TRUNCATE TABLE `users`;
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role_id`, `vit_id`, `department`, `year_or_category`, `phone`, `is_active`, `is_verified`) VALUES
(1, 'Aarav Sharma', '21bce1001@vitstudent.ac.in', '$2a$10$cs7f5WaJyZD5A3ouL3sFvu9LSd9THnzILgUGusLY6OIU3iBF6OfsS', 1, '21BCE1001', 'Computer Science (SCOPE)', '3rd Year B.Tech', '9876543210', 1, 1),
(2, 'Sneha Patel', '22bce2045@vitstudent.ac.in', '$2a$10$cs7f5WaJyZD5A3ouL3sFvu9LSd9THnzILgUGusLY6OIU3iBF6OfsS', 1, '22BCE2045', 'Software Engineering (SCOPE)', '2nd Year B.Tech', '9876543211', 1, 1),
(3, 'Dr. Rajesh Kumar', 'rajesh.kumar@vit.ac.in', '$2a$10$cs7f5WaJyZD5A3ouL3sFvu9LSd9THnzILgUGusLY6OIU3iBF6OfsS', 2, 'EMP50412', 'Electronics & Comm (SENSE)', 'Associate Professor', '9876543212', 1, 1),
(4, 'Ramesh V (Security Officer)', 'security.ramesh@vit.ac.in', '$2a$10$cs7f5WaJyZD5A3ouL3sFvu9LSd9THnzILgUGusLY6OIU3iBF6OfsS', 3, 'SEC1029', 'Campus Security Directorate', 'Senior Security Supervisor', '9876543213', 1, 1),
(5, 'VIT Central Administrator', 'admin.portal@vit.ac.in', '$2a$10$cs7f5WaJyZD5A3ouL3sFvu9LSd9THnzILgUGusLY6OIU3iBF6OfsS', 4, 'ADM001', 'Centre for Technical Support (CTS)', 'Chief Portal Administrator', '9876543214', 1, 1);

-- -------------------------------------------------------
-- ITEMS (LOST & FOUND)
-- -------------------------------------------------------
TRUNCATE TABLE `items`;
INSERT INTO `items` (`id`, `title`, `item_type`, `category_id`, `location_id`, `specific_location`, `description`, `event_date`, `event_time`, `status`, `storage_custody`, `custody_details`, `identifying_notes`, `reporter_id`, `created_at`) VALUES
(1, 'Dell XPS 15 Laptop (Silver)', 'LOST', 1, 1, 'SJT 4th Floor - Lab 412 Bench', 'Lost silver Dell XPS 15 laptop in a dark grey protective sleeve. Has a GitHub octocat sticker and an Arch Linux sticker on the lid.', '2026-09-05', '03:30 PM', 'ACTIVE', 'SAFELY_WITH_ME', NULL, 'Serial ending in 98X1, 16GB RAM model', 1, NOW() - INTERVAL 2 DAY),

(2, 'Dell 130W USB-C Power Adapter & Cable', 'FOUND', 1, 1, 'SJT 4th Floor - Near Lab 412', 'Found a genuine Dell 130W USB Type-C oval brick charger left plugged into the wall outlet socket near the wooden benches outside Lab 412.', '2026-09-05', '04:15 PM', 'ACTIVE', 'SAFELY_WITH_ME', 'Safely in my room at Men\'s Hostel D-Block, ready for claimant', 'Has a small white tape marked "A.S." on the wire', 2, NOW() - INTERVAL 2 DAY),

(3, 'Brown Tommy Hilfiger Leather Bi-Fold Wallet', 'LOST', 2, 7, 'Foodys outdoor tables near Gazebo juice stall', 'Lost genuine brown leather wallet during lunch break. Contains VIT faculty card, emergency cash, and metro pass.', '2026-09-06', '01:15 PM', 'CLAIM_APPROVED', 'SAFELY_WITH_ME', NULL, 'VIT ID EMP50412 inside with driving license', 3, NOW() - INTERVAL 1 DAY),

(4, 'Found Brown Men\'s Wallet with Identification', 'FOUND', 2, 7, 'Foodys stone seating bench', 'Handed over by cleaning staff: Dark brown bi-fold wallet found beneath table #14 in Foodys courtyard.', '2026-09-06', '02:00 PM', 'CLAIM_APPROVED', 'SECURITY_OFFICE', 'Central Security Office Safe #2, Shelf B', 'Contains faculty identification and currency', 4, NOW() - INTERVAL 1 DAY),

(5, 'VIT Smart RFID Student ID Card - 21BCE1001', 'LOST', 3, 3, 'Periyar Central Library 2nd Floor Reference Section', 'Lost blue lanyard with transparent ID holder containing VIT student ID card 21BCE1001 during evening study session.', '2026-09-06', '07:30 PM', 'ACTIVE', 'SAFELY_WITH_ME', NULL, 'Has green VIT lanyard with metal clip', 1, NOW() - INTERVAL 1 DAY),

(6, 'Casio fx-991EX ClassWiz Scientific Calculator', 'FOUND', 1, 2, 'Technology Tower (TT) 3rd Floor - Room TT318', 'Black and white Casio scientific calculator left behind on the front row desk after the CAT examination.', '2026-09-04', '11:45 AM', 'RECOVERED', 'SAFELY_WITH_ME', 'Handed over to rightful student owner', 'Engraved with initials "S.P." on back panel', 2, NOW() - INTERVAL 3 DAY),

(7, 'Hydro Flask 750ml Matte Blue Insulated Bottle', 'LOST', 6, 9, 'Sports Stadium spectator gallery near badminton court', 'Cobalt blue insulated vacuum water bottle with black flex cap. Minor dent at the base rim.', '2026-09-07', '06:00 AM', 'ACTIVE', 'SAFELY_WITH_ME', NULL, 'Scratch on the bottom logo', 2, NOW()),

(8, 'Titan Octane Men\'s Chronograph Wristwatch', 'FOUND', 9, 12, 'Dr. B.R. Ambedkar Auditorium - Row G Seat 18', 'Silver stainless steel watch with dark blue dial found after the freshman orientation ceremony.', '2026-09-06', '05:00 PM', 'ACTIVE', 'SECURITY_OFFICE', 'Security Post #1 Display Showcase', 'Chronograph buttons with subtle scratch near bezel', 4, NOW() - INTERVAL 1 DAY);

-- -------------------------------------------------------
-- ITEM IMAGES
-- -------------------------------------------------------
TRUNCATE TABLE `item_images`;
INSERT INTO `item_images` (`id`, `item_id`, `image_url`, `is_primary`) VALUES
(1, 1, '/uploads/sample-laptop.svg', 1),
(2, 2, '/uploads/sample-charger.svg', 1),
(3, 3, '/uploads/sample-wallet.svg', 1),
(4, 4, '/uploads/sample-wallet.svg', 1),
(5, 5, '/uploads/sample-idcard.svg', 1),
(6, 6, '/uploads/sample-calculator.svg', 1),
(7, 7, '/uploads/sample-bottle.svg', 1),
(8, 8, '/uploads/sample-watch.svg', 1);

-- -------------------------------------------------------
-- CONTACT REQUESTS (PRIVACY CLAIMS)
-- -------------------------------------------------------
TRUNCATE TABLE `contact_requests`;
INSERT INTO `contact_requests` (`id`, `item_id`, `requester_id`, `reporter_id`, `verification_message`, `status`, `response_notes`, `created_at`, `reviewed_at`) VALUES
(1, 4, 3, 4, 'Greetings Security Office. This is Dr. Rajesh Kumar (EMP50412). The brown Tommy Hilfiger wallet found at Foodys belongs to me. It contains my official VIT Faculty ID card with number EMP50412 and my Tamil Nadu driving license in the left internal flap pocket.', 'APPROVED', 'Verified with Faculty Database. Claimant identity confirmed. You may collect from Main Gate Security Office between 9 AM and 6 PM.', NOW() - INTERVAL 18 HOUR, NOW() - INTERVAL 16 HOUR);

-- -------------------------------------------------------
-- NOTIFICATIONS
-- -------------------------------------------------------
TRUNCATE TABLE `notifications`;
INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `message`, `link_url`, `is_read`, `created_at`) VALUES
(1, 4, 'CONTACT_REQUEST', 'New Claim Request for Brown Wallet', 'Dr. Rajesh Kumar has submitted ownership verification proof for item #4.', '/activity', 1, NOW() - INTERVAL 18 HOUR),
(2, 3, 'CLAIM_APPROVED', 'Claim Approved by Security Office', 'Your ownership verification for Found Brown Men\'s Wallet has been approved! You can now access verified contact & collection instructions.', '/activity', 1, NOW() - INTERVAL 16 HOUR),
(3, 1, 'POSSIBLE_MATCH', 'Possible Match: Dell Charger at SJT', 'A Dell 130W USB-C charger found at SJT has an 82% match with your lost report.', '/items/2', 0, NOW() - INTERVAL 12 HOUR),
(4, 2, 'RECOVERED', 'Item Marked Recovered', 'Your report for Casio Scientific Calculator has been marked as recovered. Thank you for contributing to VIT campus integrity!', '/activity', 1, NOW() - INTERVAL 1 DAY);

-- -------------------------------------------------------
-- CUSTODY LOGS
-- -------------------------------------------------------
TRUNCATE TABLE `custody_logs`;
INSERT INTO `custody_logs` (`id`, `item_id`, `handled_by`, `previous_custody`, `new_custody`, `remarks`, `created_at`) VALUES
(1, 4, 4, 'FOUND_BY_CLEANER', 'SECURITY_OFFICE_LOCKER_2B', 'Item logged into physical custody locker by Officer Ramesh', NOW() - INTERVAL 22 HOUR),
(2, 8, 4, 'FOUND_AUDITORIUM', 'SECURITY_OFFICE_SHOWCASE_1', 'Item transferred to auditorium security safe', NOW() - INTERVAL 20 HOUR);

-- -------------------------------------------------------
-- AUDIT LOGS
-- -------------------------------------------------------
TRUNCATE TABLE `audit_logs`;
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `entity_type`, `entity_id`, `ip_address`, `details`, `created_at`) VALUES
(1, 1, 'USER_LOGIN', 'USER', 1, '192.168.1.104', 'Student logged into portal via VIT institutional SSO credentials', NOW() - INTERVAL 2 DAY),
(2, 1, 'ITEM_CREATE', 'ITEM', 1, '192.168.1.104', 'Created LOST item report: Dell XPS 15 Laptop', NOW() - INTERVAL 2 DAY),
(3, 2, 'ITEM_CREATE', 'ITEM', 2, '192.168.1.108', 'Created FOUND item report: Dell 130W USB-C Charger', NOW() - INTERVAL 2 DAY),
(4, 3, 'CLAIM_SUBMIT', 'CONTACT_REQUEST', 1, '192.168.1.150', 'Submitted ownership verification for item #4', NOW() - INTERVAL 18 HOUR),
(5, 4, 'CLAIM_APPROVE', 'CONTACT_REQUEST', 1, '192.168.1.200', 'Approved claim after verifying faculty credentials', NOW() - INTERVAL 16 HOUR);

SET FOREIGN_KEY_CHECKS = 1;
