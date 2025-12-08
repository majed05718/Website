-- Migration: Advanced Permissions System
-- Description: 3-Layer Permission Model (Module + Row-Level + Field Groups)
-- Author: System
-- Date: 2025-11-30

-- ===========================================
-- 1. System Roles (Built-in, Non-deletable)
-- ===========================================
CREATE TABLE IF NOT EXISTS system_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  display_name_ar VARCHAR(200) NOT NULL,
  display_name_en VARCHAR(200) NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ===========================================
-- 2. Custom Roles (User-created)
-- ===========================================
CREATE TABLE IF NOT EXISTS custom_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_id UUID REFERENCES offices(id) ON DELETE CASCADE,  -- NULL = system-wide
  name VARCHAR(100) NOT NULL,
  display_name_ar VARCHAR(200) NOT NULL,
  display_name_en VARCHAR(200),
  description TEXT,
  based_on_role UUID REFERENCES system_roles(id),  -- Template role
  created_by VARCHAR(20),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(office_id, name)
);

-- ===========================================
-- 3. Role Permissions
-- ===========================================
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id UUID NOT NULL,
  role_type VARCHAR(20) NOT NULL CHECK (role_type IN ('system', 'custom')),
  
  -- Module
  module VARCHAR(50) NOT NULL,  -- 'properties', 'customers', 'contracts', 'appointments', 'payments', etc.
  
  -- Actions (Row-Level Security)
  can_view VARCHAR(20) CHECK (can_view IN ('all', 'team', 'own', 'assigned', 'none')) DEFAULT 'none',
  can_edit VARCHAR(20) CHECK (can_edit IN ('all', 'team', 'own', 'assigned', 'none')) DEFAULT 'none',
  can_delete VARCHAR(20) CHECK (can_delete IN ('all', 'team', 'own', 'assigned', 'none')) DEFAULT 'none',
  
  -- Field Groups (JSON)
  field_groups JSONB DEFAULT '{}',
  -- Example: {"financial": true, "contact": false, "sensitive": false}
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(role_id, role_type, module)
);

-- Index for faster permission lookups
CREATE INDEX IF NOT EXISTS idx_role_permissions_lookup 
ON role_permissions(role_id, role_type, module);

-- ===========================================
-- 4. User Property Assignments (Row-Level Security)
-- ===========================================
CREATE TABLE IF NOT EXISTS user_property_assignments (
  user_phone VARCHAR(20) NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  assigned_by VARCHAR(20),
  notes TEXT,
  PRIMARY KEY (user_phone, property_id)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_property_assignments_user 
ON user_property_assignments(user_phone);

CREATE INDEX IF NOT EXISTS idx_property_assignments_property 
ON user_property_assignments(property_id);

-- ===========================================
-- 5. User Role Assignments
-- ===========================================
CREATE TABLE IF NOT EXISTS user_role_assignments (
  user_phone VARCHAR(20) PRIMARY KEY,
  role_id UUID NOT NULL,
  role_type VARCHAR(20) NOT NULL CHECK (role_type IN ('system', 'custom')),
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  assigned_by VARCHAR(20),
  notes TEXT
);

-- Index for role lookups
CREATE INDEX IF NOT EXISTS idx_user_role_assignments_role 
ON user_role_assignments(role_id, role_type);

-- ===========================================
-- SEED DATA: Default System Roles
-- ===========================================

-- Insert system roles
INSERT INTO system_roles (name, display_name_ar, display_name_en, description) VALUES
('system_admin', 'مدير النظام', 'System Administrator', 'Full system access across all offices'),
('office_admin', 'مدير المكتب', 'Office Administrator', 'Full access within assigned office'),
('manager', 'مدير', 'Manager', 'Operational management with most permissions'),
('accountant', 'محاسب', 'Accountant', 'Financial data access, limited operational access'),
('salesperson', 'مندوب مبيعات', 'Salesperson', 'Customer-facing, limited financial access'),
('staff', 'موظف', 'Staff', 'Basic operational access')
ON CONFLICT (name) DO NOTHING;

-- ===========================================
-- SEED DATA: Default Permissions
-- ===========================================

-- Get role IDs for seeding
DO $$
DECLARE
  r_system_admin UUID;
  r_office_admin UUID;
  r_manager UUID;
  r_accountant UUID;
  r_salesperson UUID;
  r_staff UUID;
BEGIN
  -- Get role IDs
  SELECT id INTO r_system_admin FROM system_roles WHERE name = 'system_admin';
  SELECT id INTO r_office_admin FROM system_roles WHERE name = 'office_admin';
  SELECT id INTO r_manager FROM system_roles WHERE name = 'manager';
  SELECT id INTO r_accountant FROM system_roles WHERE name = 'accountant';
  SELECT id INTO r_salesperson FROM system_roles WHERE name = 'salesperson';
  SELECT id INTO r_staff FROM system_roles WHERE name = 'staff';

  -- ========================================
  -- SYSTEM ADMIN: Full access to everything
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_system_admin, 'system', 'properties', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'customers', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'contracts', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'appointments', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'payments', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'maintenance', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'users', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'offices', 'all', 'all', 'all', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_system_admin, 'system', 'reports', 'all', 'all', 'none', '{"financial": true, "contact": true, "sensitive": true}')
  ON CONFLICT DO NOTHING;

  -- ========================================
  -- OFFICE ADMIN: Full access within office
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_office_admin, 'system', 'properties', 'team', 'team', 'team', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_office_admin, 'system', 'customers', 'team', 'team', 'team', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_office_admin, 'system', 'contracts', 'team', 'team', 'team', '{"financial": true, "contact": true, "sensitive": true}'),
  (r_office_admin, 'system', 'appointments', 'team', 'team', 'team', '{"financial": true, "contact": true, "sensitive": false}'),
  (r_office_admin, 'system', 'payments', 'team', 'team', 'team', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_office_admin, 'system', 'maintenance', 'team', 'team', 'team', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_office_admin, 'system', 'users', 'team', 'team', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_office_admin, 'system', 'reports', 'team', 'none', 'none', '{"financial": true, "contact": true, "sensitive": false}')
  ON CONFLICT DO NOTHING;

  -- ========================================
  -- MANAGER: Operations management
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_manager, 'system', 'properties', 'team', 'team', 'none', '{"financial": true, "contact": true, "sensitive": false}'),
  (r_manager, 'system', 'customers', 'team', 'team', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_manager, 'system', 'contracts', 'team', 'team', 'none', '{"financial": true, "contact": true, "sensitive": false}'),
  (r_manager, 'system', 'appointments', 'team', 'team', 'team', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_manager, 'system', 'payments', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_manager, 'system', 'maintenance', 'team', 'team', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_manager, 'system', 'reports', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}')
  ON CONFLICT DO NOTHING;

  -- ========================================
  -- ACCOUNTANT: Financial data access
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_accountant, 'system', 'properties', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'customers', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'contracts', 'team', 'team', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'appointments', 'none', 'none', 'none', '{"financial": false, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'payments', 'team', 'team', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'maintenance', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}'),
  (r_accountant, 'system', 'reports', 'team', 'none', 'none', '{"financial": true, "contact": false, "sensitive": false}')
  ON CONFLICT DO NOTHING;

  -- ========================================
  -- SALESPERSON: Customer-facing
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_salesperson, 'system', 'properties', 'assigned', 'assigned', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_salesperson, 'system', 'customers', 'own', 'own', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_salesperson, 'system', 'contracts', 'own', 'none', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_salesperson, 'system', 'appointments', 'own', 'own', 'own', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_salesperson, 'system', 'payments', 'none', 'none', 'none', '{"financial": false, "contact": false, "sensitive": false}'),
  (r_salesperson, 'system', 'maintenance', 'none', 'none', 'none', '{"financial": false, "contact": false, "sensitive": false}')
  ON CONFLICT DO NOTHING;

  -- ========================================
  -- STAFF: Basic access
  -- ========================================
  INSERT INTO role_permissions (role_id, role_type, module, can_view, can_edit, can_delete, field_groups) VALUES
  (r_staff, 'system', 'properties', 'team', 'team', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_staff, 'system', 'customers', 'team', 'team', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_staff, 'system', 'contracts', 'team', 'none', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_staff, 'system', 'appointments', 'team', 'team', 'none', '{"financial": false, "contact": true, "sensitive": false}'),
  (r_staff, 'system', 'payments', 'none', 'none', 'none', '{"financial": false, "contact": false, "sensitive": false}'),
  (r_staff, 'system', 'maintenance', 'team', 'team', 'none', '{"financial": false, "contact": false, "sensitive": false}')
  ON CONFLICT DO NOTHING;

END $$;

-- ===========================================
-- MIGRATE EXISTING USERS
-- ===========================================
-- Assign existing users to their current roles as system roles
INSERT INTO user_role_assignments (user_phone, role_id, role_type, assigned_at)
SELECT 
  up.phone_number,
  sr.id,
  'system',
  NOW()
FROM user_permissions up
JOIN system_roles sr ON sr.name = up.role
ON CONFLICT (user_phone) DO UPDATE
SET role_id = EXCLUDED.role_id,
    role_type = EXCLUDED.role_type;

-- ===========================================
-- HELPER FUNCTIONS
-- ===========================================

-- Function to get user's permissions
CREATE OR REPLACE FUNCTION get_user_permissions(p_phone VARCHAR(20))
RETURNS TABLE (
  module VARCHAR(50),
  can_view VARCHAR(20),
  can_edit VARCHAR(20),
  can_delete VARCHAR(20),
  field_groups JSONB
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rp.module,
    rp.can_view,
    rp.can_edit,
    rp.can_delete,
    rp.field_groups
  FROM user_role_assignments ura
  JOIN role_permissions rp ON rp.role_id = ura.role_id AND rp.role_type = ura.role_type
  WHERE ura.user_phone = p_phone;
END;
$$ LANGUAGE plpgsql;

-- Function to check if user has access to specific property
CREATE OR REPLACE FUNCTION user_has_property_access(
  p_phone VARCHAR(20),
  p_property_id UUID
) RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS(
    SELECT 1
    FROM user_property_assignments
    WHERE user_phone = p_phone AND property_id = p_property_id
  );
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- AUDIT TRIGGER
-- ===========================================

-- Create audit log table
CREATE TABLE IF NOT EXISTS permission_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action VARCHAR(50) NOT NULL,  -- 'role_created', 'role_updated', 'role_deleted', 'role_assigned', etc.
  entity_type VARCHAR(50),  -- 'custom_role', 'user_assignment', etc.
  entity_id UUID,
  performed_by VARCHAR(20),
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for audit log
CREATE INDEX IF NOT EXISTS idx_permission_audit_log_date 
ON permission_audit_log(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_permission_audit_log_user 
ON permission_audit_log(performed_by, created_at DESC);

COMMENT ON TABLE permission_audit_log IS 'Audit trail for all permission-related changes';
