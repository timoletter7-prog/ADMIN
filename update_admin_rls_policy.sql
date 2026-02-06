-- Update the RLS policy to allow anonymous SELECT for admin login
DROP POLICY IF EXISTS "Allow authenticated users to read admin users" ON admin_gebruikers;
DROP POLICY IF EXISTS "Allow anon and authenticated users to read admin users" ON admin_gebruikers;

CREATE POLICY "Allow anon and authenticated users to read admin users" ON admin_gebruikers
  FOR SELECT USING (auth.role() = 'anon' OR auth.role() = 'authenticated');
