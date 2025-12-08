-- ==========================================
-- FINAL EXECUTION PACKAGE (ALL FEATURES)
-- ==========================================
-- Includes:
-- 1. Contract Templates
-- 2. Advanced Financials (Owner Settlements)
-- 3. Property Management Fees
-- 4. MISSING TABLES FIX (Preferences, Appointments, Notifications, Financials)
-- ==========================================

-- 1. CONTRACT TEMPLATES MODULE
-- ==========================================

CREATE TABLE IF NOT EXISTS contract_templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('residential', 'commercial', 'management')),
  content TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;

-- Policies for Templates
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'contract_templates' AND policyname = 'Users can view templates of their office') THEN
        CREATE POLICY "Users can view templates of their office"
          ON contract_templates FOR SELECT
          USING (office_id IN (
            SELECT office_id FROM user_permissions WHERE id = auth.uid()
          ));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'contract_templates' AND policyname = 'Admins/Managers can manage templates') THEN
        CREATE POLICY "Admins/Managers can manage templates"
          ON contract_templates FOR ALL
          USING (office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE id = auth.uid()
            AND role IN ('owner', 'manager', 'system_admin', 'office_admin')
          ));
    END IF;
END $$;


-- 2. FINANCIAL REPORTING MODULE (Expenses & Settlements)
-- ==========================================

-- A. Expenses Table (Enhanced)
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL, -- Linked to specific property
  unit_id UUID REFERENCES units(id) ON DELETE SET NULL, -- Linked to specific unit (optional)
  category VARCHAR(100) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  reference_number VARCHAR(100),
  payment_method VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

-- B. Owner Statements (Settlements)
CREATE TABLE IF NOT EXISTS owner_statements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id),
  owner_id UUID NOT NULL, -- References the owner (user/contact)
  property_id UUID REFERENCES properties(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  total_income DECIMAL(15, 2) DEFAULT 0,
  total_expenses DECIMAL(15, 2) DEFAULT 0,
  management_fee_amount DECIMAL(15, 2) DEFAULT 0,
  management_fee_pct DECIMAL(5, 2) DEFAULT 2.5, -- e.g. 2.5%
  net_payout DECIMAL(15, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'draft', -- draft, approved, paid
  generated_at TIMESTAMPTZ DEFAULT NOW(),
  generated_by UUID REFERENCES user_permissions(id)
);

-- C. Add Management Fee to Properties (If not exists)
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='properties' AND column_name='management_fee_pct') THEN
        ALTER TABLE properties ADD COLUMN management_fee_pct DECIMAL(5, 2) DEFAULT 0.00;
    END IF;
END $$;

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE owner_statements ENABLE ROW LEVEL SECURITY;

-- Policies for Expenses
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'expenses' AND policyname = 'Users can view expenses of their office') THEN
        CREATE POLICY "Users can view expenses of their office"
          ON expenses FOR SELECT
          USING (office_id IN (
            SELECT office_id FROM user_permissions WHERE id = auth.uid()
          ));
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'expenses' AND policyname = 'Admins/Managers/Accountants can manage expenses') THEN
        CREATE POLICY "Admins/Managers/Accountants can manage expenses"
          ON expenses FOR ALL
          USING (office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE id = auth.uid() 
            AND role IN ('owner', 'manager', 'system_admin', 'office_admin', 'accountant')
          ));
    END IF;
END $$;

-- Policies for Owner Statements
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'owner_statements' AND policyname = 'Users can view statements of their office') THEN
        CREATE POLICY "Users can view statements of their office"
          ON owner_statements FOR SELECT
          USING (office_id IN (
            SELECT office_id FROM user_permissions WHERE id = auth.uid()
          ));
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'owner_statements' AND policyname = 'Admins can generate statements') THEN
        CREATE POLICY "Admins can generate statements"
          ON owner_statements FOR ALL
          USING (office_id IN (
             SELECT office_id FROM user_permissions 
             WHERE id = auth.uid() AND role IN ('owner', 'manager', 'accountant')
          ));
    END IF;
END $$;

-- 3. SEED DEFAULT DATA
-- ==========================================
INSERT INTO contract_templates (id, office_id, name, type, content, is_default, created_by)
SELECT 
  uuid_generate_v4(),
  id,
  'عقد إيجار سكني موحد',
  'residential',
  '# عقد إيجار سكني
  
  إنه في يوم {{contract_date}} الموافق {{contract_date_hijri}}، تم الاتفاق بين كل من:
  
  1. الطرف الأول (المؤجر): {{office_name}}
  2. الطرف الثاني (المستأجر): {{tenant_name}}
  
  على تأجير الوحدة العقارية: {{property_title}}
  
  مدة العقد: {{duration_months}} شهر.
  القيمة الإيجارية: {{total_amount}} ريال سعودي.
  
  طريقة الدفع: {{payment_frequency}}
  
  المصاريف والإدارة: يتحمل المالك رسوم إدارة بنسبة {{management_fee_pct}}%.',
  true,
  NULL
FROM offices WHERE office_code = 'system'
ON CONFLICT DO NOTHING;


-- 4. MISSING TABLES FIX (Preferences, Appointments, Notifications, Financials)
-- ==========================================

-- User Preferences
DROP TABLE IF EXISTS user_preferences CASCADE;
CREATE TABLE user_preferences (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES user_permissions(id) ON DELETE CASCADE,
  dashboard_layout JSONB DEFAULT '[]',
  theme VARCHAR(50) DEFAULT 'light',
  hidden_widgets JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'user_preferences' AND policyname = 'Users can manage their own preferences') THEN
        CREATE POLICY "Users can manage their own preferences" ON user_preferences
          USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
    END IF;
END $$;

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  type VARCHAR(50) NOT NULL, -- viewing, meeting, etc.
  status VARCHAR(50) DEFAULT 'scheduled', -- scheduled, completed, cancelled
  date DATE NOT NULL,
  start_time VARCHAR(20) NOT NULL, -- changed to varchar to be safe with string inputs
  end_time VARCHAR(20) NOT NULL,
  
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  unit_id UUID REFERENCES units(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  assigned_staff_id UUID REFERENCES user_permissions(id) ON DELETE SET NULL,
  
  location VARCHAR(255),
  meeting_link TEXT,
  notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'appointments' AND policyname = 'Users can view appointments of their office') THEN
        CREATE POLICY "Users can view appointments of their office" ON appointments
          USING (office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'appointments' AND policyname = 'Users can manage appointments of their office') THEN
        CREATE POLICY "Users can manage appointments of their office" ON appointments
          USING (office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()));
    END IF;
END $$;

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_permissions(id) ON DELETE CASCADE, -- specific user or null for office-wide
  
  type VARCHAR(50) NOT NULL, -- info, warning, success, error
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(255),
  priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high
  
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'notifications' AND policyname = 'Users can view their notifications') THEN
        CREATE POLICY "Users can view their notifications" ON notifications
          USING (
            (user_id = auth.uid()) OR 
            (user_id IS NULL AND office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()))
          );
    END IF;
END $$;

-- Financial Categories
CREATE TABLE IF NOT EXISTS financial_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID REFERENCES offices(id) ON DELETE CASCADE, -- Nullable if system default
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL, -- income, expense
  is_system BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'financial_categories' AND policyname = 'Users can view categories') THEN
        CREATE POLICY "Users can view categories" ON financial_categories
          USING (is_system = true OR office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()));
    END IF;
END $$;

-- Financial Transactions (Matching FinancialsService)
CREATE TABLE IF NOT EXISTS financial_transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  type VARCHAR(50) NOT NULL, -- income, expense
  category_id UUID REFERENCES financial_categories(id),
  transaction_date TIMESTAMP NOT NULL,
  
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  unit_id UUID REFERENCES units(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES customers(id) ON DELETE SET NULL, -- optionally linked to customer
  
  description TEXT,
  reference_number VARCHAR(100),
  payment_method VARCHAR(50),
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'financial_transactions' AND policyname = 'Users can view transactions of their office') THEN
        CREATE POLICY "Users can view transactions of their office" ON financial_transactions
          USING (office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'financial_transactions' AND policyname = 'Users can manage transactions of their office') THEN
        CREATE POLICY "Users can manage transactions of their office" ON financial_transactions
          USING (office_id IN (SELECT office_id FROM user_permissions WHERE id = auth.uid()));
    END IF;
END $$;

-- Seed some categories
INSERT INTO financial_categories (id, name, type, is_system) VALUES
(uuid_generate_v4(), 'إيجار', 'income', true),
(uuid_generate_v4(), 'رسوم إدارة', 'income', true),
(uuid_generate_v4(), 'صيانة', 'expense', true),
(uuid_generate_v4(), 'كهرباء', 'expense', true),
(uuid_generate_v4(), 'مياه', 'expense', true),
(uuid_generate_v4(), 'نظافة', 'expense', true)
ON CONFLICT DO NOTHING;
