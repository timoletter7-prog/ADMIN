-- Create table for admin users (gebruikers)
CREATE TABLE IF NOT EXISTS admin_gebruikers (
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
CREATE INDEX IF NOT EXISTS idx_admin_gebruikers_username ON admin_gebruikers(username);

-- Create index on role for filtering
CREATE INDEX IF NOT EXISTS idx_admin_gebruikers_role ON admin_gebruikers(role);

-- Enable Row Level Security (RLS)
ALTER TABLE admin_gebruikers ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to read admin users" ON admin_gebruikers;
DROP POLICY IF EXISTS "Allow anon and authenticated users to read admin users" ON admin_gebruikers;
DROP POLICY IF EXISTS "Allow service role to manage admin users" ON admin_gebruikers;

-- Create policy for anon and authenticated users to read admin users (for login)
CREATE POLICY "Allow anon and authenticated users to read admin users" ON admin_gebruikers
  FOR SELECT USING (auth.role() = 'anon' OR auth.role() = 'authenticated');

-- Create policy for service role to manage admin users
CREATE POLICY "Allow service role to manage admin users" ON admin_gebruikers
  FOR ALL USING (auth.role() = 'service_role');
