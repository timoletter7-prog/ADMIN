-- Add password_hash column to existing admin_gebruikers table
ALTER TABLE admin_gebruikers
ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) NOT NULL DEFAULT 'temp_password';

-- Note: After running this, you should update the default password for existing admin users
-- Example: UPDATE admin_gebruikers SET password_hash = 'your_actual_password' WHERE id = 1;

-- Also, you may want to remove the default after setting proper passwords:
-- ALTER TABLE admin_gebruikers ALTER COLUMN password_hash DROP DEFAULT;
