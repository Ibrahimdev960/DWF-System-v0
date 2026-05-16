-- ============================================================
-- Run in Supabase SQL Editor if 001 stopped before cases / rest
-- Requires: regions, members, campaigns, donations (from 001 top)
-- Note: uses member_tasks (not public.tasks — other app may own tasks)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_code TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL
    CHECK (category IN ('widow','orphan','sick','laborer','religious_worker','other')),
  region_id UUID REFERENCES public.regions(id),
  description TEXT,
  assigned_to UUID REFERENCES public.members(id),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active','completed','closed')),
  created_by UUID REFERENCES public.members(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cases_region ON public.cases(region_id);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_to ON public.cases(assigned_to);

CREATE TABLE IF NOT EXISTS public.distributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID REFERENCES public.cases(id),
  campaign_id UUID REFERENCES public.campaigns(id),
  amount_pkr NUMERIC NOT NULL CHECK (amount_pkr > 0),
  region_id UUID REFERENCES public.regions(id),
  distributed_at DATE NOT NULL,
  notes TEXT,
  logged_by UUID REFERENCES public.members(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.member_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES public.members(id),
  assigned_by UUID REFERENCES public.members(id),
  campaign_id UUID REFERENCES public.campaigns(id),
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','in_progress','completed','overdue')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_member_tasks_assigned_to ON public.member_tasks(assigned_to);

CREATE TABLE IF NOT EXISTS public.blood_donors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID REFERENCES public.members(id),
  full_name TEXT NOT NULL,
  blood_group TEXT NOT NULL
    CHECK (blood_group IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  phone TEXT NOT NULL,
  region_id UUID REFERENCES public.regions(id),
  is_available BOOLEAN DEFAULT TRUE,
  last_donated DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blood_donors_blood_group ON public.blood_donors(blood_group, is_available);

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES public.members(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('task','campaign','fund','announcement','blood_request')),
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications(recipient_id, is_read);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS cases_updated_at ON public.cases;
CREATE TRIGGER cases_updated_at
  BEFORE UPDATE ON public.cases
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS member_tasks_updated_at ON public.member_tasks;
CREATE TRIGGER member_tasks_updated_at
  BEFORE UPDATE ON public.member_tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
