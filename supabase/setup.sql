-- ============================================
-- SUPABASE SETUP SQL
-- Run this in your Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. RLS POLICIES FOR PROFILES
-- ============================================

-- Users can view all profiles (for seeing teammates)
CREATE POLICY "Users can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- ============================================
-- 3. RLS POLICIES FOR COMPANIES
-- ============================================

-- Authenticated users can view all companies
CREATE POLICY "Authenticated users can view companies"
ON companies FOR SELECT
TO authenticated
USING (true);

-- Authenticated users can create companies
CREATE POLICY "Authenticated users can create companies"
ON companies FOR INSERT
TO authenticated
WITH CHECK (true);

-- Authenticated users can update companies
CREATE POLICY "Authenticated users can update companies"
ON companies FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Authenticated users can delete companies
CREATE POLICY "Authenticated users can delete companies"
ON companies FOR DELETE
TO authenticated
USING (true);

-- ============================================
-- 4. RLS POLICIES FOR CONTACTS
-- ============================================

CREATE POLICY "Authenticated users can view contacts"
ON contacts FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create contacts"
ON contacts FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update contacts"
ON contacts FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete contacts"
ON contacts FOR DELETE
TO authenticated
USING (true);

-- ============================================
-- 5. RLS POLICIES FOR DEALS
-- ============================================

CREATE POLICY "Authenticated users can view deals"
ON deals FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create deals"
ON deals FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update deals"
ON deals FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete deals"
ON deals FOR DELETE
TO authenticated
USING (true);

-- ============================================
-- 6. RLS POLICIES FOR TASKS
-- ============================================

CREATE POLICY "Authenticated users can view tasks"
ON tasks FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create tasks"
ON tasks FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update tasks"
ON tasks FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete tasks"
ON tasks FOR DELETE
TO authenticated
USING (true);

-- ============================================
-- 7. RLS POLICIES FOR ACTIVITIES
-- ============================================

CREATE POLICY "Authenticated users can view activities"
ON activities FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can create activities"
ON activities FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete activities"
ON activities FOR DELETE
TO authenticated
USING (true);

-- ============================================
-- 8. TRIGGER FOR AUTO PROFILE CREATION
-- ============================================

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 9. TRIGGER FOR UPDATED_AT TIMESTAMPS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_companies_updated_at ON companies;
CREATE TRIGGER update_companies_updated_at
  BEFORE UPDATE ON companies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_contacts_updated_at ON contacts;
CREATE TRIGGER update_contacts_updated_at
  BEFORE UPDATE ON contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_deals_updated_at ON deals;
CREATE TRIGGER update_deals_updated_at
  BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 10. TRIGGER FOR DEAL STAGE CHANGES
-- ============================================

CREATE OR REPLACE FUNCTION public.update_deal_stage_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.stage IS DISTINCT FROM NEW.stage THEN
    NEW.stage_updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_deal_stage_timestamp ON deals;
CREATE TRIGGER update_deal_stage_timestamp
  BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION public.update_deal_stage_timestamp();

-- ============================================
-- 11. ENABLE REALTIME
-- ============================================

-- Enable realtime for tables (run these one at a time if needed)
ALTER PUBLICATION supabase_realtime ADD TABLE companies;
ALTER PUBLICATION supabase_realtime ADD TABLE contacts;
ALTER PUBLICATION supabase_realtime ADD TABLE deals;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE activities;

-- ============================================
-- 12. DASHBOARD VIEWS
-- ============================================

-- View for deals by stage
CREATE OR REPLACE VIEW deals_by_stage AS
SELECT
  stage,
  COUNT(*) as count,
  COALESCE(SUM(value), 0) as total_value
FROM deals
WHERE stage NOT IN ('won', 'lost')
GROUP BY stage
ORDER BY
  CASE stage
    WHEN 'lead' THEN 1
    WHEN 'qualified' THEN 2
    WHEN 'proposal' THEN 3
    WHEN 'negotiation' THEN 4
  END;

-- View for monthly deal stats
CREATE OR REPLACE VIEW monthly_deals_stats AS
SELECT
  DATE_TRUNC('month', created_at) as month,
  COUNT(*) as deals_created,
  COUNT(*) FILTER (WHERE stage = 'won') as deals_won,
  COUNT(*) FILTER (WHERE stage = 'lost') as deals_lost,
  COALESCE(SUM(value) FILTER (WHERE stage = 'won'), 0) as revenue
FROM deals
GROUP BY DATE_TRUNC('month', created_at)
ORDER BY month DESC
LIMIT 12;

-- ============================================
-- DONE!
-- ============================================
-- Your Supabase database is now configured with:
-- - Row Level Security on all tables
-- - Auto profile creation on signup
-- - Automatic updated_at timestamps
-- - Real-time subscriptions enabled
-- - Dashboard views for analytics
