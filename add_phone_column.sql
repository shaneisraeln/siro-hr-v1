-- Add phone_number column to users table
ALTER TABLE users ADD COLUMN phone_number VARCHAR(20);

-- Add an index for better performance  
CREATE INDEX IF NOT EXISTS idx_users_phone_number ON users(phone_number);

-- You can update Pavi's phone number with this query (replace with actual number):
-- UPDATE users SET phone_number = '+1234567890' WHERE name ILIKE '%pavi%';