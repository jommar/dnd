-- ============================================
-- D&D Tabletop Game Database Initialization
-- ============================================
-- This script runs when MySQL container starts
-- Creates the application user and sets up privileges
-- ============================================

-- Create application database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `dnd_game`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Use the application database
USE `dnd_game`;

-- Create application user with limited privileges
CREATE USER IF NOT EXISTS 'dnd_app'@'%' IDENTIFIED BY 'dnd_app_password';
CREATE USER IF NOT EXISTS 'dnd_app'@'localhost' IDENTIFIED BY 'dnd_app_password';

-- Grant privileges to application user
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE, SHOW VIEW
  ON `dnd_game`.* 
  TO 'dnd_app'@'%';

GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE, SHOW VIEW
  ON `dnd_game`.* 
  TO 'dnd_app'@'localhost';

-- Create migration user (for running migrations)
CREATE USER IF NOT EXISTS 'dnd_migrate'@'%' IDENTIFIED BY 'dnd_migrate_password';
CREATE USER IF NOT EXISTS 'dnd_migrate'@'localhost' IDENTIFIED BY 'dnd_migrate_password';

-- Grant all privileges for migration user (for creating tables, etc.)
GRANT ALL PRIVILEGES 
  ON `dnd_game`.* 
  TO 'dnd_migrate'@'%';

GRANT ALL PRIVILEGES 
  ON `dnd_game`.* 
  TO 'dnd_migrate'@'localhost';

-- Create read-only user for reporting/analytics
CREATE USER IF NOT EXISTS 'dnd_readonly'@'%' IDENTIFIED BY 'dnd_readonly_password';
CREATE USER IF NOT EXISTS 'dnd_readonly'@'localhost' IDENTIFIED BY 'dnd_readonly_password';

-- Grant read-only privileges
GRANT SELECT, SHOW VIEW
  ON `dnd_game`.* 
  TO 'dnd_readonly'@'%';

GRANT SELECT, SHOW VIEW
  ON `dnd_game`.* 
  TO 'dnd_readonly'@'localhost';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- ============================================
-- Performance Optimization Settings
-- ============================================

-- Set session variables for better performance
SET GLOBAL innodb_buffer_pool_size = 256 * 1024 * 1024;
SET GLOBAL innodb_log_file_size = 64 * 1024 * 1024;
SET GLOBAL innodb_flush_log_at_trx_commit = 2;
SET GLOBAL max_connections = 200;
SET GLOBAL thread_cache_size = 10;

-- ============================================
-- Initial Data (Optional - for development)
-- ============================================

-- Uncomment the following section to add initial test data
/*
-- Insert test races
INSERT INTO races (id, name, description, ability_bonuses) VALUES
  (UUID(), 'Human', 'Versatile and ambitious humans', '{"str": 1, "dex": 1, "con": 1, "int": 1, "wis": 1, "cha": 1}'),
  (UUID(), 'Elf', 'Graceful and long-lived elves', '{"dex": 2, "int": 1}'),
  (UUID(), 'Dwarf', 'Sturdy and resilient dwarves', '{"con": 2, "wis": 1}'),
  (UUID(), 'Halfling', 'Small and nimble halflings', '{"dex": 2, "cha": 1}')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Insert test classes
INSERT INTO classes (id, name, description, hit_die) VALUES
  (UUID(), 'Fighter', 'Master of martial combat', 10),
  (UUID(), 'Wizard', 'Scholar of arcane magic', 6),
  (UUID(), 'Cleric', 'Divine servant of a deity', 8),
  (UUID(), 'Rogue', 'Skilled in stealth and trickery', 8)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Insert test items
INSERT INTO items (id, name, description, type, weight, value) VALUES
  (UUID(), 'Longsword', 'A versatile martial weapon', 'weapon', 3.0, 15.0),
  (UUID(), 'Leather Armor', 'Light armor made of leather', 'armor', 10.0, 10.0),
  (UUID(), 'Healing Potion', 'Restores 2d4+2 hit points', 'potion', 0.5, 50.0),
  (UUID(), 'Backpack', 'Carries equipment and supplies', 'container', 5.0, 2.0)
ON DUPLICATE KEY UPDATE name = VALUES(name);
*/

-- ============================================
-- Database Maintenance Recommendations
-- ============================================

-- Note: For production, consider adding:
-- 1. Regular backup procedures
-- 2. Monitoring and alerting
-- 3. Connection pooling configuration
-- 4. Query optimization and indexing strategy

-- ============================================
-- Security Recommendations
-- ============================================

-- Note: For production, consider:
-- 1. Using stronger passwords
-- 2. Restricting user access by IP
-- 3. Regular password rotation
-- 4. Audit logging
-- 5. SSL/TLS for database connections

-- ============================================
-- Completion Message
-- ============================================

SELECT 'D&D Game Database initialized successfully!' AS message;

-- Show created users
SELECT 
  user, 
  host,
  'Application User' AS role
FROM mysql.user 
WHERE user LIKE 'dnd_%'
ORDER BY user, host;