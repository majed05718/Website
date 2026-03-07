-- Migration: Add account lockout fields to user_permissions table
-- Date: 2025-11-25
-- Purpose: FIX-002 - Implement account lockout per ISO 27001 A.9.4.3

ALTER TABLE user_permissions 
ADD COLUMN IF NOT EXISTS failed_login_attempts INT DEFAULT 0 NOT NULL,
ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;

-- Create index for lockout queries
CREATE INDEX IF NOT EXISTS idx_user_permissions_locked_until 
ON user_permissions(locked_until) 
WHERE locked_until IS NOT NULL;

-- Add comment
COMMENT ON COLUMN user_permissions.failed_login_attempts IS 'Counter for consecutive failed login attempts';
COMMENT ON COLUMN user_permissions.locked_until IS 'Account locked until this timestamp (NULL = not locked)';

-- Migration rollback:
-- ALTER TABLE user_permissions DROP COLUMN IF EXISTS failed_login_attempts;
-- ALTER TABLE user_permissions DROP COLUMN IF EXISTS locked_until;
-- DROP INDEX IF EXISTS idx_user_permissions_locked_until;
