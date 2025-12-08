-- Create RPC functions for dashboard analytics

-- 1. Get properties by status
CREATE OR REPLACE FUNCTION get_properties_by_status(p_office_id UUID)
RETURNS TABLE(status TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(properties.status, 'available')::TEXT as status,
    COUNT(*)::BIGINT as count
  FROM properties
  WHERE office_id = p_office_id
  GROUP BY properties.status;
END;
$$ LANGUAGE plpgsql;

-- 2. Get active contracts count
CREATE OR REPLACE FUNCTION get_active_contracts_count(p_office_id UUID)
RETURNS BIGINT AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM rental_contracts
    WHERE office_id = p_office_id AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql;

-- 3. Get monthly revenue
CREATE OR REPLACE FUNCTION get_monthly_revenue(p_office_id UUID)
RETURNS NUMERIC AS $$
BEGIN
  RETURN COALESCE((
    SELECT SUM(amount)
    FROM rental_payments
    WHERE office_id = p_office_id 
      AND status = 'paid'
      AND paid_date >= DATE_TRUNC('month', CURRENT_DATE)
  ), 0);
END;
$$ LANGUAGE plpgsql;

-- 4. Get maintenance by status
CREATE OR REPLACE FUNCTION get_maintenance_by_status(p_office_id UUID)
RETURNS TABLE(status TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(maintenance_requests.status, 'pending')::TEXT as status,
    COUNT(*)::BIGINT as count
  FROM maintenance_requests
  WHERE office_id = p_office_id
  GROUP BY maintenance_requests.status;
END;
$$ LANGUAGE plpgsql;

-- 5. Get properties by type
CREATE OR REPLACE FUNCTION get_properties_by_type(p_office_id UUID)
RETURNS TABLE(property_type TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(properties.property_type, 'apartment')::TEXT as property_type,
    COUNT(*)::BIGINT as count
  FROM properties
  WHERE office_id = p_office_id
  GROUP BY properties.property_type;
END;
$$ LANGUAGE plpgsql;

-- 6. Get properties by city
CREATE OR REPLACE FUNCTION get_properties_by_city(p_office_id UUID)
RETURNS TABLE(location_city TEXT, count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(properties.location_city, 'غير محدد')::TEXT as location_city,
    COUNT(*)::BIGINT as count
  FROM properties
  WHERE office_id = p_office_id
  GROUP BY properties.location_city;
END;
$$ LANGUAGE plpgsql;

-- 7. Get properties price aggregate
CREATE OR REPLACE FUNCTION get_properties_price_aggregate(p_office_id UUID)
RETURNS TABLE(avgprice NUMERIC, totalprice NUMERIC) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(AVG(CAST(price AS NUMERIC)), 0) as avgprice,
    COALESCE(SUM(CAST(price AS NUMERIC)), 0) as totalprice
  FROM properties
  WHERE office_id = p_office_id AND price IS NOT NULL;
END;
$$ LANGUAGE plpgsql;

-- 8. Get properties occupancy counts
CREATE OR REPLACE FUNCTION get_properties_occupancy_counts(p_office_id UUID)
RETURNS TABLE(available BIGINT, total BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(*) FILTER (WHERE status = 'available')::BIGINT as available,
    COUNT(*)::BIGINT as total
  FROM properties
  WHERE office_id = p_office_id;
END;
$$ LANGUAGE plpgsql;
