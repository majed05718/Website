-- Data Re-encryption Script
-- Purpose: Convert app-level AES encryption to pgcrypto encryption
-- CRITICAL: Run this AFTER migration 004 is deployed
-- Requires: Downtime window, database backup

-- ============================================
-- PREREQUISITES
-- ============================================

-- 1. Verify pgcrypto is enabled
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto') THEN
    RAISE EXCEPTION 'pgcrypto extension not found. Run migration 004 first.';
  END IF;
END $$;

-- 2. Set encryption key for session
-- REPLACE WITH ACTUAL KEY FROM ENVIRONMENT
SET app.encryption_key = 'REPLACE_WITH_ACTUAL_ENCRYPTION_KEY';

-- ============================================
-- STEP 1: Identify Encrypted Records
-- ============================================

-- Count records with app-level encryption (contains ':' separator)
SELECT 
  COUNT(*) as total_customers,
  COUNT(CASE WHEN phone LIKE '%:%' THEN 1 END) as app_encrypted_phones,
  COUNT(CASE WHEN national_id LIKE '%:%' THEN 1 END) as app_encrypted_national_ids,
  COUNT(CASE WHEN phone LIKE 'c30d04%' THEN 1 END) as pgcrypto_phones,
  COUNT(CASE WHEN national_id LIKE 'c30d04%' THEN 1 END) as pgcrypto_national_ids
FROM customers;

-- ============================================
-- STEP 2: Create Temporary Decryption Function
-- ============================================

-- Function to decrypt app-level AES encryption
CREATE OR REPLACE FUNCTION decrypt_app_aes(encrypted_text text, key_hex text)
RETURNS text AS $$
DECLARE
  key_bytes bytea;
  iv_part text;
  cipher_part text;
  iv bytea;
  ciphertext bytea;
  result bytea;
BEGIN
  IF encrypted_text IS NULL OR encrypted_text = '' OR NOT encrypted_text LIKE '%:%' THEN
    RETURN encrypted_text;
  END IF;

  -- Split IV and ciphertext
  iv_part := split_part(encrypted_text, ':', 1);
  cipher_part := split_part(encrypted_text, ':', 2);

  -- Convert from hex
  iv := decode(iv_part, 'hex');
  ciphertext := decode(cipher_part, 'hex');
  key_bytes := decode(key_hex, 'hex');

  -- Decrypt using AES-256-CBC
  result := decrypt_iv(ciphertext, key_bytes, iv, 'aes-cbc/pad:pkcs');

  RETURN convert_from(result, 'UTF8');
EXCEPTION
  WHEN OTHERS THEN
    -- Return original if decryption fails
    RETURN encrypted_text;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 3: Re-encrypt Phone Numbers
-- ============================================

-- Disable trigger temporarily to prevent double encryption
ALTER TABLE customers DISABLE TRIGGER trigger_encrypt_customer_pii;

-- Re-encrypt phone numbers
-- REPLACE 'YOUR_APP_ENCRYPTION_KEY_HEX' with actual 64-char hex key
UPDATE customers
SET phone = encode(
  pgp_sym_encrypt(
    decrypt_app_aes(phone, 'YOUR_APP_ENCRYPTION_KEY_HEX'),
    current_setting('app.encryption_key', true)
  ),
  'hex'
)
WHERE phone IS NOT NULL 
  AND phone LIKE '%:%'  -- App-level encrypted
  AND phone NOT LIKE 'c30d04%';  -- Not yet pgcrypto encrypted

-- Re-encrypt national IDs
UPDATE customers
SET national_id = encode(
  pgp_sym_encrypt(
    decrypt_app_aes(national_id, 'YOUR_APP_ENCRYPTION_KEY_HEX'),
    current_setting('app.encryption_key', true)
  ),
  'hex'
)
WHERE national_id IS NOT NULL 
  AND national_id LIKE '%:%'  -- App-level encrypted
  AND national_id NOT LIKE 'c30d04%';  -- Not yet pgcrypto encrypted

-- Re-enable trigger
ALTER TABLE customers ENABLE TRIGGER trigger_encrypt_customer_pii;

-- ============================================
-- STEP 4: Verification
-- ============================================

-- Check all records are now pgcrypto encrypted
SELECT 
  COUNT(*) as total,
  COUNT(CASE WHEN phone LIKE 'c30d04%' THEN 1 END) as pgcrypto_phones,
  COUNT(CASE WHEN phone LIKE '%:%' AND phone NOT LIKE 'c30d04%' THEN 1 END) as remaining_app_phones,
  COUNT(CASE WHEN national_id LIKE 'c30d04%' THEN 1 END) as pgcrypto_ids,
  COUNT(CASE WHEN national_id LIKE '%:%' AND national_id NOT LIKE 'c30d04%' THEN 1 END) as remaining_app_ids
FROM customers;

-- Test decryption
SELECT 
  id,
  name,
  decrypt_customer_pii(phone, current_setting('app.encryption_key', true)) as decrypted_phone,
  decrypt_customer_pii(national_id, current_setting('app.encryption_key', true)) as decrypted_id
FROM customers
LIMIT 5;

-- ============================================
-- STEP 5: Cleanup
-- ============================================

DROP FUNCTION IF EXISTS decrypt_app_aes(text, text);

-- ============================================
-- NOTES
-- ============================================

-- Expected Results:
-- - All phone/national_id fields start with 'c30d04' (pgcrypto hex prefix)
-- - No records with ':' separator remaining
-- - Decryption returns plaintext values

-- If verification fails:
-- 1. Check encryption key is correct
-- 2. Check app-level encryption key hex is correct
-- 3. Restore from backup and retry
