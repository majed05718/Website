-- Create financial categories table
CREATE TABLE IF NOT EXISTS financial_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    office_id UUID REFERENCES offices(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('income', 'expense')) NOT NULL,
    is_system BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create financial transactions table
CREATE TABLE IF NOT EXISTS financial_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    office_id UUID REFERENCES offices(id) ON DELETE CASCADE,
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    contract_id UUID REFERENCES rental_contracts(id) ON DELETE SET NULL,
    category_id UUID REFERENCES financial_categories(id),
    amount DECIMAL(15, 2) NOT NULL,
    transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
    description TEXT,
    status TEXT CHECK (status IN ('pending', 'completed', 'cancelled')) DEFAULT 'completed',
    payment_method TEXT CHECK (payment_method IN ('cash', 'transfer', 'check', 'card', 'other')),
    reference_number TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO financial_categories (name, type, is_system) VALUES
('إيجار', 'income', true),
('عمولة سعي', 'income', true),
('رسوم إدارة', 'income', true),
('صيانة', 'expense', true),
('كهرباء', 'expense', true),
('مياه', 'expense', true),
('رواتب', 'expense', true),
('تسويق', 'expense', true),
('نظافة', 'expense', true),
('أخرى', 'expense', true);

-- Enable RLS
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_transactions ENABLE ROW LEVEL SECURITY;

-- Policies for financial_categories
CREATE POLICY "Users can view system categories and their office categories" ON financial_categories
    FOR SELECT USING (
        is_system = true 
        OR office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE phone_number = current_setting('request.jwt.claim.phone', true)
        )
    );

CREATE POLICY "Admins can manage office categories" ON financial_categories
    FOR ALL USING (
        office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE phone_number = current_setting('request.jwt.claim.phone', true)
            AND role IN ('system_admin', 'office_admin')
        )
    );

-- Policies for financial_transactions
CREATE POLICY "Users can view their office transactions" ON financial_transactions
    FOR SELECT USING (
        office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE phone_number = current_setting('request.jwt.claim.phone', true)
        )
    );

CREATE POLICY "Users can insert transactions for their office" ON financial_transactions
    FOR INSERT WITH CHECK (
        office_id IN (
            SELECT office_id FROM user_permissions 
            WHERE phone_number = current_setting('request.jwt.claim.phone', true)
        )
    );

-- RPC for Financial Stats
CREATE OR REPLACE FUNCTION get_financial_stats(
    p_office_id UUID,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE (
    total_income DECIMAL,
    total_expense DECIMAL,
    net_profit DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(SUM(CASE WHEN fc.type = 'income' THEN ft.amount ELSE 0 END), 0) as total_income,
        COALESCE(SUM(CASE WHEN fc.type = 'expense' THEN ft.amount ELSE 0 END), 0) as total_expense,
        COALESCE(SUM(CASE WHEN fc.type = 'income' THEN ft.amount ELSE -ft.amount END), 0) as net_profit
    FROM financial_transactions ft
    JOIN financial_categories fc ON ft.category_id = fc.id
    WHERE ft.office_id = p_office_id
    AND ft.transaction_date BETWEEN p_start_date AND p_end_date
    AND ft.status = 'completed';
END;
$$ LANGUAGE plpgsql;
