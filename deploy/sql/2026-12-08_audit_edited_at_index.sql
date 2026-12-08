-- HSI Utilities: edited_at index on the three audit tables
-- Target: MySQL 5.7, database his_kkm
--
-- The Audit Log (GET /api/audit-trail) and the Ticket Report filter every audit table by a date range on
-- edited_at and sort by it; the existing indexes start with other columns, so those queries scanned the
-- whole table. Safe to run more than once: each index is added only when missing. Run the 2026-11-25
-- scripts first on a database where the tables do not exist yet. The backend makes the same change
-- itself on first use when its DB account has ALTER rights.
--
-- Run:  mysql -h <host> -u <user> -p his_kkm < 2026-12-08_audit_edited_at_index.sql

USE his_kkm;

SET @sql = (SELECT IF(COUNT(*) = 0,
        'ALTER TABLE report_edit_audit ADD INDEX idx_report_edit_audit_edited_at (edited_at)', 'SELECT 1')
    FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'report_edit_audit' AND index_name = 'idx_report_edit_audit_edited_at');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(COUNT(*) = 0,
        'ALTER TABLE discharge_date_audit ADD INDEX idx_discharge_date_audit_edited_at (edited_at)', 'SELECT 1')
    FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'discharge_date_audit' AND index_name = 'idx_discharge_date_audit_edited_at');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @sql = (SELECT IF(COUNT(*) = 0,
        'ALTER TABLE his_fix_audit ADD INDEX idx_his_fix_audit_edited_at (edited_at)', 'SELECT 1')
    FROM information_schema.statistics
    WHERE table_schema = DATABASE() AND table_name = 'his_fix_audit' AND index_name = 'idx_his_fix_audit_edited_at');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
