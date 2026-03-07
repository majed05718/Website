-- Migration: Implement pgcrypto Database-Level Encryption
-- Date: 2025-11-25
-- Purpose: FIX-005 - ISO 27001 A.10.1.1 compliant encryption at rest
-- CRITICAL: This migration will re-encrypt existing data

-- ============================================
-- STEP 1: Enable pgcrypto Extension
-- ============================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================
-- STEP 2: Create Encryption/Decryption Functions
-- ============================================

-- Function to encrypt PII fields
CREATE OR REPLACE FUNCTION encrypt_pii()
RETURNS TRIGGER AS $$
BEGIN
  -- Encrypt phone if not already encrypted and not null
  IF NEW.phone IS NOT NULL AND NEW.phone NOT LIKE 'c30d04%' THEN
    NEW.phone = encode(
      pgp_sym_encrypt(
        NEW.phone,
        current_setting('app.encryption_key', true)
      ),
      'hex'
    );
  END IF;

  -- Encrypt national_id if not already encrypted and not null
  IF NEW.national_id IS NOT NULL AND NEW.national_id NOT LIKE 'c30d04%' THEN
    NEW.national_id = encode(
      pgp_sym_encrypt(
        NEW.national_id,
        current_setting('app.encryption_key', true)
      ),
      'hex'
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to decrypt PII fields (for application use)
CREATE OR REPLACE FUNCTION decrypt_customer_pii(encrypted_value text, encryption_key text)
RETURNS text AS $$
BEGIN
  IF encrypted_value IS NULL OR encrypted_value = '' THEN
    RETURN encrypted_value;
  END IF;
  
  -- Check if already encrypted with pgp (starts with 'c30d04' in hex)
  IF encrypted_value LIKE 'c30d04%' THEN
    RETURN pgp_sym_decrypt(
      decode(encrypted_value, 'hex'),
      encryption_key
    );
  ELSE
    -- Return as-is if not encrypted (backward compatibility during migration)
    RETURN encrypted_value;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    -- Return encrypted value if decryption fails
    RETURN encrypted_value;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 3: Attach Triggers to customers Table
-- ============================================

-- Drop existing trigger if it exists
DROP TRIGGER IF EXISTS trigger_encrypt_customer_pii ON customers;

-- Create trigger for INSERT and UPDATE
CREATE TRIGGER trigger_encrypt_customer_pii
  BEFORE INSERT OR UPDATE ON customers
  FOR EACH ROW
  EXECUTE FUNCTION encrypt_pii();

-- ============================================
-- STEP 4: Comments for Documentation
-- ============================================

COMMENT ON FUNCTION encrypt_pii() IS 
'Automatically encrypts PII fields (phone, national_id) using pgcrypto before INSERT/UPDATE. ISO 27001 A.10.1.1 compliance.';

COMMENT ON FUNCTION decrypt_customer_pii(text, text) IS 
'Decrypts pgcrypto-encrypted PII fields. Used by application layer when reading data.';

COMMENT ON TRIGGER trigger_encrypt_customer_pii ON customers IS 
'Ensures all PII is encrypted at database level before storage.';

-- ============================================
-- STEP 5: Set Encryption Key (Session-Level)
-- ============================================

-- Note: Application must set encryption key at session start:
-- SET app.encryption_key = 'your_encryption_key_here';

-- ============================================
-- STEP 6: Verification Queries
-- ============================================

-- Verify extension enabled
SELECT * FROM pg_extension WHERE extname = 'pgcrypto';

-- Verify functions created
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname IN ('encrypt_pii', 'decrypt_customer_pii');

-- Verify trigger attached
SELECT tgname, tgrelid::regclass, tgfoid::regproc 
FROM pg_trigger 
WHERE tgname = 'trigger_encrypt_customer_pii';

-- Test encryption (requires key to be set first)
-- SET app.encryption_key = 'test_key_32_characters_long!!!';
-- INSERT INTO customers (office_id, name, phone, type) 
-- VALUES ('00000000-0000-0000-0000-000000000000', 'Test', '+966501234567', 'buyer');
-- SELECT phone FROM customers WHERE name = 'Test';
-- Should return encrypted hex string starting with 'c30d04'

-- ============================================
-- MIGRATION NOTES
-- ============================================

-- CRITICAL: Before running this migration:
-- 1. Backup all customer data
-- 2. Plan downtime window (data re-encryption required)
-- 3. Ensure ENCRYPTION_KEY is set in application environment

-- Migration Strategy:
-- Phase 1: Deploy this migration (enables pgcrypto, creates functions/triggers)
-- Phase 2: Deploy application code that sets encryption key per session
-- Phase 3: Run re-encryption script to convert app-level encrypted data to pgcrypto

-- ============================================
-- ROLLBACK SCRIPT
-- ============================================

-- DROP TRIGGER IF EXISTS trigger_encrypt_customer_pii ON customers;
-- DROP FUNCTION IF EXISTS encrypt_pii();
-- DROP FUNCTION IF EXISTS decrypt_customer_pii(text, text);
-- DROP EXTENSION IF EXISTS pgcrypto;
