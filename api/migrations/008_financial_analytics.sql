-- 1. Financial Analytics Table (Snapshots)
CREATE TABLE IF NOT EXISTS financial_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_id UUID REFERENCES offices(id) ON DELETE CASCADE,
  report_period DATE NOT NULL, -- First day of the month
  revenue NUMERIC DEFAULT 0,
  expenses NUMERIC DEFAULT 0,
  profit NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(office_id, report_period)
);

-- 2. KPI Tracking Table
CREATE TABLE IF NOT EXISTS kpi_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  office_id UUID REFERENCES offices(id) ON DELETE CASCADE,
  kpi_name VARCHAR(50) NOT NULL, -- 'revenue', 'occupancy', 'new_contracts'
  target_value NUMERIC NOT NULL,
  current_value NUMERIC DEFAULT 0,
  report_period DATE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(office_id, kpi_name, report_period)
);

-- 3. RPC: Get Revenue Trends (Last 12 months)
CREATE OR REPLACE FUNCTION get_revenue_trends(p_office_id UUID, p_months INT DEFAULT 12)
RETURNS TABLE(month TEXT, revenue NUMERIC) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    TO_CHAR(date_trunc('month', series), 'YYYY-MM') as month,
    COALESCE(SUM(rp.amount), 0) as revenue
  FROM generate_series(
    date_trunc('month', CURRENT_DATE) - (p_months - 1 || ' months')::interval,
    date_trunc('month', CURRENT_DATE),
    '1 month'::interval
  ) as series
  LEFT JOIN rental_payments rp ON 
    date_trunc('month', rp.paid_date) = series 
    AND rp.office_id = p_office_id
    AND rp.status = 'paid'
  GROUP BY series
  ORDER BY series;
END;
$$ LANGUAGE plpgsql;

-- 4. RPC: Get Outstanding Balance
CREATE OR REPLACE FUNCTION get_outstanding_balance(p_office_id UUID)
RETURNS NUMERIC AS $$
BEGIN
  RETURN COALESCE((
    SELECT SUM(amount)
    FROM rental_payments
    WHERE office_id = p_office_id 
      AND status = 'pending'
      AND due_date < CURRENT_DATE
  ), 0);
END;
$$ LANGUAGE plpgsql;

-- 5. RPC: Calculate and Update Monthly Financials (Helper to populate table)
CREATE OR REPLACE FUNCTION update_monthly_financials(p_office_id UUID, p_month DATE)
RETURNS VOID AS $$
DECLARE
  v_revenue NUMERIC;
  v_expenses NUMERIC;
BEGIN
  -- Calculate Revenue
  SELECT COALESCE(SUM(amount), 0) INTO v_revenue
  FROM rental_payments
  WHERE office_id = p_office_id 
    AND status = 'paid'
    AND date_trunc('month', paid_date) = date_trunc('month', p_month);

  -- Calculate Expenses (Assuming maintenance costs or similar, placeholder for now)
  -- For now, we don't have an expenses table, so we'll assume 0 or add logic later
  v_expenses := 0;

  -- Upsert into financial_analytics
  INSERT INTO financial_analytics (office_id, report_period, revenue, expenses, profit)
  VALUES (p_office_id, date_trunc('month', p_month), v_revenue, v_expenses, v_revenue - v_expenses)
  ON CONFLICT (office_id, report_period)
  DO UPDATE SET 
    revenue = EXCLUDED.revenue,
    expenses = EXCLUDED.expenses,
    profit = EXCLUDED.profit,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;
