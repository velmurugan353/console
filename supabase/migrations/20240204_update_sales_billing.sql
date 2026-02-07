-- Migration to add billing columns to sales table
ALTER TABLE sales 
ADD COLUMN IF NOT EXISTS customer_name TEXT,
ADD COLUMN IF NOT EXISTS customer_email TEXT,
ADD COLUMN IF NOT EXISTS customer_phone TEXT,
ADD COLUMN IF NOT EXISTS customer_gstin TEXT,
ADD COLUMN IF NOT EXISTS tax_amount DECIMAL(10, 2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS subtotal DECIMAL(10, 2) DEFAULT 0;

-- Update existing records to set subtotal and tax if they are 0
UPDATE sales 
SET subtotal = total_amount, 
    tax_amount = 0 
WHERE subtotal = 0 OR subtotal IS NULL;
