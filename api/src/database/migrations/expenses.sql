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
