-- Migration: Complete RLS Policies for Multi-Tenancy
-- Date: 2025-11-25
-- Purpose: FIX-003 - Add missing RLS policies for properties, rental_contracts, rental_payments

-- ============================================
-- PROPERTIES TABLE RLS POLICIES
-- ============================================

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- SELECT Policy
CREATE POLICY "Users can view properties from their office" 
ON properties FOR SELECT 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- INSERT Policy
CREATE POLICY "Users can insert properties to their office" 
ON properties FOR INSERT 
WITH CHECK (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- UPDATE Policy
CREATE POLICY "Users can update properties in their office" 
ON properties FOR UPDATE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- DELETE Policy
CREATE POLICY "Users can delete properties in their office" 
ON properties FOR DELETE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- ============================================
-- RENTAL_CONTRACTS TABLE RLS POLICIES
-- ============================================

ALTER TABLE rental_contracts ENABLE ROW LEVEL SECURITY;

-- SELECT Policy
CREATE POLICY "Users can view contracts from their office" 
ON rental_contracts FOR SELECT 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- INSERT Policy
CREATE POLICY "Users can insert contracts to their office" 
ON rental_contracts FOR INSERT 
WITH CHECK (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- UPDATE Policy
CREATE POLICY "Users can update contracts in their office" 
ON rental_contracts FOR UPDATE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- DELETE Policy
CREATE POLICY "Users can delete contracts in their office" 
ON rental_contracts FOR DELETE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- ============================================
-- RENTAL_PAYMENTS TABLE RLS POLICIES
-- ============================================

ALTER TABLE rental_payments ENABLE ROW LEVEL SECURITY;

-- SELECT Policy
CREATE POLICY "Users can view payments from their office" 
ON rental_payments FOR SELECT 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- INSERT Policy
CREATE POLICY "Users can insert payments to their office" 
ON rental_payments FOR INSERT 
WITH CHECK (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- UPDATE Policy
CREATE POLICY "Users can update payments in their office" 
ON rental_payments FOR UPDATE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- DELETE Policy
CREATE POLICY "Users can delete payments in their office" 
ON rental_payments FOR DELETE 
USING (office_id = (auth.jwt() ->> 'officeId')::uuid);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Verify RLS is enabled
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('properties', 'rental_contracts', 'rental_payments');

-- List all policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename IN ('properties', 'rental_contracts', 'rental_payments')
ORDER BY tablename, cmd;

-- ============================================
-- ROLLBACK (if needed)
-- ============================================

-- DROP POLICY "Users can view properties from their office" ON properties;
-- DROP POLICY "Users can insert properties to their office" ON properties;
-- DROP POLICY "Users can update properties in their office" ON properties;
-- DROP POLICY "Users can delete properties in their office" ON properties;
-- ALTER TABLE properties DISABLE ROW LEVEL SECURITY;

-- DROP POLICY "Users can view contracts from their office" ON rental_contracts;
-- DROP POLICY "Users can insert contracts to their office" ON rental_contracts;
-- DROP POLICY "Users can update contracts in their office" ON rental_contracts;
-- DROP POLICY "Users can delete contracts in their office" ON rental_contracts;
-- ALTER TABLE rental_contracts DISABLE ROW LEVEL SECURITY;

-- DROP POLICY "Users can view payments from their office" ON rental_payments;
-- DROP POLICY "Users can insert payments to their office" ON rental_payments;
-- DROP POLICY "Users can update payments in their office" ON rental_payments;
-- DROP POLICY "Users can delete payments in their office" ON rental_payments;
-- ALTER TABLE rental_payments DISABLE ROW LEVEL SECURITY;
