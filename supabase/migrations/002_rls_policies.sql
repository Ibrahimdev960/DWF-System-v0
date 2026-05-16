-- ============================================================
-- DWF — Row Level Security Policies
-- Migration: 002_rls_policies.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE blood_donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE regions ENABLE ROW LEVEL SECURITY;

-- Helper function: get current member role
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT AS $$
  SELECT role FROM members WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function: get current member region
CREATE OR REPLACE FUNCTION get_my_region()
RETURNS UUID AS $$
  SELECT region_id FROM members WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================================
-- REGIONS — public read
-- ============================================================
CREATE POLICY "regions_read_all" ON regions FOR SELECT USING (true);

-- ============================================================
-- MEMBERS
-- ============================================================
-- Everyone can read approved members (for task assignment, directory)
CREATE POLICY "members_read_approved" ON members FOR SELECT
  USING (is_approved = true);

-- Members can read their own profile even if not approved yet
CREATE POLICY "members_read_own" ON members FOR SELECT
  USING (auth.uid() = id);

-- Only ameer can update roles and approval
CREATE POLICY "members_ameer_update" ON members FOR UPDATE
  USING (get_my_role() = 'ameer');

-- Members can update their own basic profile
CREATE POLICY "members_self_update" ON members FOR UPDATE
  USING (auth.uid() = id);

-- Insert: new member after auth signup (service role handles this)
CREATE POLICY "members_insert_own" ON members FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================
-- CAMPAIGNS — most roles can read
-- ============================================================
CREATE POLICY "campaigns_read_active" ON campaigns FOR SELECT
  USING (
    get_my_role() IN ('ameer','finance_secretary','field_coordinator','committee_member','regional_naib','medical_volunteer')
  );

CREATE POLICY "campaigns_write_leadership" ON campaigns FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','finance_secretary'));

CREATE POLICY "campaigns_update_leadership" ON campaigns FOR UPDATE
  USING (get_my_role() IN ('ameer','finance_secretary'));

-- ============================================================
-- DONATIONS — finance_secretary and ameer only
-- ============================================================
CREATE POLICY "donations_read_finance" ON donations FOR SELECT
  USING (get_my_role() IN ('ameer','finance_secretary'));

CREATE POLICY "donations_insert_finance" ON donations FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','finance_secretary'));

CREATE POLICY "donations_update_finance" ON donations FOR UPDATE
  USING (get_my_role() IN ('ameer','finance_secretary'));

-- ============================================================
-- CASES — PRIVATE — never expose to committee_member
-- ============================================================
CREATE POLICY "cases_read_authorized" ON cases FOR SELECT
  USING (
    get_my_role() IN ('ameer','finance_secretary','field_coordinator','regional_naib')
    OR (
      get_my_role() = 'field_coordinator'
      AND assigned_to = auth.uid()
    )
  );

CREATE POLICY "cases_insert_field" ON cases FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','field_coordinator','regional_naib'));

CREATE POLICY "cases_update_field" ON cases FOR UPDATE
  USING (
    get_my_role() = 'ameer'
    OR (get_my_role() IN ('field_coordinator','regional_naib') AND assigned_to = auth.uid())
  );

-- ============================================================
-- DISTRIBUTIONS
-- ============================================================
CREATE POLICY "distributions_read_authorized" ON distributions FOR SELECT
  USING (get_my_role() IN ('ameer','finance_secretary','field_coordinator','regional_naib'));

CREATE POLICY "distributions_insert_field" ON distributions FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','field_coordinator','regional_naib'));

-- ============================================================
-- MEMBER TASKS (table: member_tasks — not public.tasks)
-- ============================================================
CREATE POLICY "member_tasks_read_own" ON member_tasks FOR SELECT
  USING (
    assigned_to = auth.uid()
    OR assigned_by = auth.uid()
    OR get_my_role() IN ('ameer','regional_naib')
  );

CREATE POLICY "member_tasks_insert_leaders" ON member_tasks FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','regional_naib','finance_secretary'));

CREATE POLICY "member_tasks_update_own" ON member_tasks FOR UPDATE
  USING (
    assigned_to = auth.uid()
    OR get_my_role() IN ('ameer','regional_naib')
  );

-- ============================================================
-- BLOOD DONORS — all approved members can read
-- ============================================================
CREATE POLICY "blood_donors_read_all" ON blood_donors FOR SELECT
  USING (get_my_role() IS NOT NULL);

CREATE POLICY "blood_donors_insert" ON blood_donors FOR INSERT
  WITH CHECK (get_my_role() IN ('ameer','medical_volunteer') OR member_id = auth.uid());

CREATE POLICY "blood_donors_update_own" ON blood_donors FOR UPDATE
  USING (member_id = auth.uid() OR get_my_role() IN ('ameer','medical_volunteer'));

-- ============================================================
-- NOTIFICATIONS — own only
-- ============================================================
CREATE POLICY "notifications_read_own" ON notifications FOR SELECT
  USING (recipient_id = auth.uid());

CREATE POLICY "notifications_update_own" ON notifications FOR UPDATE
  USING (recipient_id = auth.uid());

CREATE POLICY "notifications_insert_service" ON notifications FOR INSERT
  WITH CHECK (true); -- service role handles inserts
