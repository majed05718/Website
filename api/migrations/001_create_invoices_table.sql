-- Migration: Create invoices table for ZATCA Phase 2
-- Date: 2025-11-25

CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  office_id UUID NOT NULL,
  payment_id UUID NOT NULL,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  invoice_xml TEXT NOT NULL,
  invoice_hash VARCHAR(64) NOT NULL,
  qr_code_base64 TEXT NOT NULL,
  zatca_invoice_id VARCHAR(100),
  zatca_status VARCHAR(20) DEFAULT 'pending',
  zatca_error_message TEXT,
  reported_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Foreign key constraints
  CONSTRAINT fk_invoices_office FOREIGN KEY (office_id) REFERENCES offices(id) ON DELETE CASCADE,
  CONSTRAINT fk_invoices_payment FOREIGN KEY (payment_id) REFERENCES rental_payments(id) ON DELETE CASCADE,
  
  -- Indexes for query performance
  CONSTRAINT idx_invoices_office_id CREATE INDEX ON invoices(office_id),
  CONSTRAINT idx_invoices_payment_id CREATE INDEX ON invoices(payment_id),
  CONSTRAINT idx_invoices_zatca_status CREATE INDEX ON invoices(zatca_status)
);

-- Add comment
COMMENT ON TABLE invoices IS 'ZATCA Phase 2 e-invoicing records with XML storage and reporting status';

-- Trigger for auto-updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_invoices_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_invoices_updated_at
  BEFORE UPDATE ON invoices
  FOR EACH ROW
  EXECUTE FUNCTION update_invoices_updated_at();
