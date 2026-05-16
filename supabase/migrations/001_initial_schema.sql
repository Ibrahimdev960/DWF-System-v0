-- ============================================================
-- DWF — Dildar Welfare Foundation — Initial Schema
-- Migration: 001_initial_schema.sql
-- ============================================================

-- Regions
CREATE TABLE IF NOT EXISTS regions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_en TEXT NOT NULL,
  name_ur TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Members (extends auth.users)
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name_en TEXT,
  full_name_ur TEXT,
  phone TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'committee_member'
    CHECK (role IN ('ameer','finance_secretary','field_coordinator','committee_member','medical_volunteer','regional_naib')),
  region_id UUID REFERENCES regions(id),
  blood_group TEXT CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  is_approved BOOLEAN DEFAULT FALSE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_en TEXT NOT NULL,
  title_ur TEXT NOT NULL,
  description_ur TEXT,
  target_families INT NOT NULL DEFAULT 0,
  target_amount_pkr NUMERIC NOT NULL DEFAULT 0,
  collected_amount_pkr NUMERIC NOT NULL DEFAULT 0,
  families_helped INT NOT NULL DEFAULT 0,
  start_date DATE NOT NULL,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','completed','cancelled')),
  region_id UUID REFERENCES regions(id),
  created_by UUID REFERENCES members(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Donations
CREATE TABLE IF NOT EXISTS donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id),
  amount_pkr NUMERIC NOT NULL CHECK (amount_pkr > 0),
  channel TEXT NOT NULL CHECK (channel IN ('easypaisa','bank_transfer','cash','jazzcash')),
  donor_name TEXT,
  donor_phone TEXT,
  region_id UUID REFERENCES regions(id),
  receipt_number TEXT UNIQUE NOT NULL,
  notes TEXT,
  recorded_by UUID REFERENCES members(id),
  donated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Beneficiary Cases (PRIVATE)
CREATE TABLE IF NOT EXISTS cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_code TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('widow','orphan','sick','laborer','religious_worker','other')),
  region_id UUID REFERENCES regions(id),
  description TEXT,
  assigned_to UUID REFERENCES members(id),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','completed','closed')),
  created_by UUID REFERENCES members(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Distributions
CREATE TABLE IF NOT EXISTS distributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES cases(id),
  campaign_id UUID REFERENCES campaigns(id),
  amount_pkr NUMERIC NOT NULL CHECK (amount_pkr > 0),
  region_id UUID REFERENCES regions(id),
  distributed_at DATE NOT NULL,
  notes TEXT,
  logged_by UUID REFERENCES members(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Member tasks (named member_tasks — public.tasks may exist for another app feature)
CREATE TABLE IF NOT EXISTS member_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES members(id),
  assigned_by UUID REFERENCES members(id),
  campaign_id UUID REFERENCES campaigns(id),
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','in_progress','completed','overdue')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blood Donors
CREATE TABLE IF NOT EXISTS blood_donors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES members(id),
  full_name TEXT NOT NULL,
  blood_group TEXT NOT NULL
    CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  phone TEXT NOT NULL,
  region_id UUID REFERENCES regions(id),
  is_available BOOLEAN DEFAULT TRUE,
  last_donated DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('task','campaign','fund','announcement','blood_request')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Repair partial runs (only when table already exists but columns are missing)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'cases') THEN
    ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS assigned_to UUID REFERENCES members(id);
    ALTER TABLE public.cases ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES members(id);
  END IF;
END $$;

-- Indexes (skip if parent table missing — run CREATE TABLE blocks above first)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'cases') THEN
    CREATE INDEX IF NOT EXISTS idx_cases_region ON public.cases(region_id);
    CREATE INDEX IF NOT EXISTS idx_cases_assigned_to ON public.cases(assigned_to);
  END IF;
END $$;

-- Indexes (tables that must exist from this migration)
CREATE INDEX IF NOT EXISTS idx_members_role ON members(role);
CREATE INDEX IF NOT EXISTS idx_members_region ON members(region_id);
CREATE INDEX IF NOT EXISTS idx_donations_campaign ON donations(campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_recorded_by ON donations(recorded_by);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_blood_donors_blood_group ON blood_donors(blood_group, is_available);
CREATE INDEX IF NOT EXISTS idx_member_tasks_assigned_to ON member_tasks(assigned_to);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER campaigns_updated_at
  BEFORE UPDATE ON campaigns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER cases_updated_at
  BEFORE UPDATE ON cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE OR REPLACE TRIGGER member_tasks_updated_at
  BEFORE UPDATE ON member_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
