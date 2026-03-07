-- Create Contract Templates Table
CREATE TABLE IF NOT EXISTS contract_templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('residential', 'commercial', 'management')),
  content TEXT NOT NULL, -- HTML/Markdown content with placeholders {{variable}}
  is_active BOOLEAN DEFAULT true,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

-- RLS Policies
ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view templates of their office"
  ON contract_templates FOR SELECT
  USING (office_id IN (
    SELECT office_id FROM user_permissions WHERE user_id = auth.uid() OR id = auth.uid()
  ));

CREATE POLICY "Admins/Managers can manage templates"
  ON contract_templates FOR ALL
  USING (office_id IN (
    SELECT office_id FROM user_permissions 
    WHERE (user_id = auth.uid() OR id = auth.uid()) 
    AND role IN ('owner', 'manager', 'system_admin', 'office_admin')
  ));

-- Seed Default Templates
INSERT INTO contract_templates (id, office_id, name, type, content, is_default, created_by)
SELECT 
  uuid_generate_v4(),
  id,
  'عقد إيجار سكني موحد',
  'residential',
  '# عقد إيجار سكني
  
  إنه في يوم {{contract_date}} الموافق {{contract_date_hijri}}، تم الاتفاق بين كل من:
  
  1. الطرف الأول (المؤجر): {{office_name}} - سجل تجاري: {{office_cr}}
  2. الطرف الثاني (المستأجر): {{tenant_name}} - هوية وطنية: {{tenant_id}}
  
  على تأجير الوحدة العقارية: {{property_title}} الواقعة في {{property_address}}
  
  مدة العقد: {{duration_months}} شهر، تبدأ من {{start_date}} وتنتهي في {{end_date}}.
  القيمة الإيجارية: {{total_amount}} ريال سعودي.
  
  طريقة الدفع: {{payment_frequency}}
  
  الشروط الإضافية:
  {{special_terms}}
  
  والله ولي التوفيق.',
  true,
  NULL
FROM offices WHERE office_code = 'system'
ON CONFLICT DO NOTHING;
-- Create Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  office_id UUID NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  category VARCHAR(100) NOT NULL, -- e.g. Maintenance, Utilities, Salaries, Marketing
  amount DECIMAL(15, 2) NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  reference_number VARCHAR(100), -- Invoice number
  payment_method VARCHAR(50), -- Cash, Transfer, Card
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES user_permissions(id)
);

-- RLS Policies
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view expenses of their office"
  ON expenses FOR SELECT
  USING (office_id IN (
    SELECT office_id FROM user_permissions WHERE user_id = auth.uid() OR id = auth.uid()
  ));

CREATE POLICY "Admins/Managers/Accountants can manage expenses"
  ON expenses FOR ALL
  USING (office_id IN (
    SELECT office_id FROM user_permissions 
    WHERE (user_id = auth.uid() OR id = auth.uid()) 
    AND role IN ('owner', 'manager', 'system_admin', 'office_admin', 'accountant')
  ));
