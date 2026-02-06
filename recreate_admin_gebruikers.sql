-- Drop the existing table if it exists
DROP TABLE IF EXISTS admin_gebruikers CASCADE;

-- Create table for admin users (gebruikers)
CREATE TABLE admin_gebruikers (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'admin',
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index on username for faster lookups
CREATE INDEX idx_admin_gebruikers_username ON admin_gebruikers(username);

-- Create index on role for filtering
CREATE INDEX idx_admin_gebruikers_role ON admin_gebruikers(role);

-- Enable Row Level Security (RLS)
ALTER TABLE admin_gebruikers ENABLE ROW LEVEL SECURITY;

-- Create policy for anon and authenticated users to read admin users (for login)
CREATE POLICY "Allow anon and authenticated users to read admin users" ON admin_gebruikers
  FOR SELECT USING (auth.role() = 'anon' OR auth.role() = 'authenticated');

-- Create policy for service role to manage admin users
CREATE POLICY "Allow service role to manage admin users" ON admin_gebruikers
  FOR ALL USING (auth.role() = 'service_role');

-- Insert a default admin user (change the password hash to a secure one)
-- Password hash for 'admin123' (use a proper hashing tool in production)
INSERT INTO admin_gebruikers (username, email, password_hash, role)
VALUES ('admin', 'timoletter7@gmail.com', 'admin123', 'admin');
