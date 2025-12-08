-- Analytics RPC Functions

-- 1. Get properties count by status
CREATE OR REPLACE FUNCTION get_properties_by_status(p_office_id UUID)
RETURNS TABLE (status VARCHAR, count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.status::VARCHAR, 
    COUNT(*)::BIGINT
  FROM properties p
  WHERE p.office_id = p_office_id
  GROUP BY p.status;
END;
$$;

-- 2. Get active contracts count
CREATE OR REPLACE FUNCTION get_active_contracts_count(p_office_id UUID)
RETURNS BIGINT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_count BIGINT;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM rental_contracts
  WHERE office_id = p_office_id AND status = 'active';
  
  RETURN v_count;
END;
$$;

-- 3. Get monthly revenue (sum of paid payments in current month)
CREATE OR REPLACE FUNCTION get_monthly_revenue(p_office_id UUID)
RETURNS DECIMAL
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_revenue DECIMAL;
BEGIN
  SELECT COALESCE(SUM(amount_paid), 0) INTO v_revenue
  FROM rental_payments
  WHERE office_id = p_office_id 
    AND status = 'paid'
    AND paid_at >= date_trunc('month', CURRENT_DATE);
  
  RETURN v_revenue;
END;
$$;

-- 4. Get maintenance request counts by status
CREATE OR REPLACE FUNCTION get_maintenance_by_status(p_office_id UUID)
RETURNS TABLE (status VARCHAR, count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    m.status::VARCHAR, 
    COUNT(*)::BIGINT
  FROM maintenance_requests m
  WHERE m.office_id = p_office_id
  GROUP BY m.status;
END;
$$;

-- 5. Get outstanding balance (sum of pending payments)
CREATE OR REPLACE FUNCTION get_outstanding_balance(p_office_id UUID)
RETURNS DECIMAL
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance DECIMAL;
BEGIN
  SELECT COALESCE(SUM(amount), 0) INTO v_balance
  FROM rental_payments
  WHERE office_id = p_office_id 
    AND status = 'pending';
  
  RETURN v_balance;
END;
$$;

-- 6. Get properties by type
CREATE OR REPLACE FUNCTION get_properties_by_type(p_office_id UUID)
RETURNS TABLE (type VARCHAR, count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.type::VARCHAR, 
    COUNT(*)::BIGINT
  FROM properties p
  WHERE p.office_id = p_office_id
  GROUP BY p.type;
END;
$$;

-- 7. Get properties by city
CREATE OR REPLACE FUNCTION get_properties_by_city(p_office_id UUID)
RETURNS TABLE (city VARCHAR, count BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.city, 
    COUNT(*)::BIGINT
  FROM properties p
  WHERE p.office_id = p_office_id
  GROUP BY p.city;
END;
$$;

-- 8. Get properties price aggregate
CREATE OR REPLACE FUNCTION get_properties_price_aggregate(p_office_id UUID)
RETURNS TABLE (avgPrice DECIMAL, totalPrice DECIMAL)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    AVG(price)::DECIMAL as avgPrice,
    SUM(price)::DECIMAL as totalPrice
  FROM properties
  WHERE office_id = p_office_id;
END;
$$;

-- 9. Get properties occupancy
CREATE OR REPLACE FUNCTION get_properties_occupancy_counts(p_office_id UUID)
RETURNS TABLE (available BIGINT, total BIGINT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE status = 'available')::BIGINT as available,
    COUNT(*)::BIGINT as total
  FROM properties
  WHERE office_id = p_office_id;
END;
$$;

-- 10. Get revenue trends (last n months)
CREATE OR REPLACE FUNCTION get_revenue_trends(p_office_id UUID, p_months INT DEFAULT 12)
RETURNS TABLE (month TEXT, revenue DECIMAL)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  WITH months AS (
    SELECT generate_series(
      date_trunc('month', CURRENT_DATE) - (p_months - 1 || ' months')::interval,
      date_trunc('month', CURRENT_DATE),
      '1 month'::interval
    ) as month_date
  )
  SELECT 
    to_char(m.month_date, 'YYYY-MM') as month,
    COALESCE(SUM(rp.amount_paid), 0) as revenue
  FROM months m
  LEFT JOIN rental_payments rp ON 
    date_trunc('month', rp.paid_at) = m.month_date 
    AND rp.office_id = p_office_id 
    AND rp.status = 'paid'
  GROUP BY m.month_date
  ORDER BY m.month_date;
END;
$$;
