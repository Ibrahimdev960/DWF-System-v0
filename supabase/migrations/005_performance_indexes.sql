-- ============================================================
-- DWF — Performance indexes for production workloads
-- Migration: 005_performance_indexes.sql
-- Run in Supabase SQL Editor after 001–004
-- ============================================================

-- Members (auth gate, directory, admin approval)
CREATE INDEX IF NOT EXISTS idx_members_is_approved ON public.members (is_approved);
CREATE INDEX IF NOT EXISTS idx_members_role ON public.members (role);
CREATE INDEX IF NOT EXISTS idx_members_region_id ON public.members (region_id);
CREATE INDEX IF NOT EXISTS idx_members_approved_region ON public.members (is_approved, region_id)
  WHERE is_approved = true;

-- Campaigns (dashboard, listing, active filter)
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns (status);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_at ON public.campaigns (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaigns_status_created ON public.campaigns (status, created_at DESC);

-- Donations (reports, fund aggregates)
CREATE INDEX IF NOT EXISTS idx_donations_campaign_id ON public.donations (campaign_id);
CREATE INDEX IF NOT EXISTS idx_donations_donated_at ON public.donations (donated_at DESC);
CREATE INDEX IF NOT EXISTS idx_donations_recorded_by ON public.donations (recorded_by);

-- Cases (field coordinators, region scope)
CREATE INDEX IF NOT EXISTS idx_cases_status ON public.cases (status);
CREATE INDEX IF NOT EXISTS idx_cases_region_id ON public.cases (region_id);
CREATE INDEX IF NOT EXISTS idx_cases_assigned_to ON public.cases (assigned_to);
CREATE INDEX IF NOT EXISTS idx_cases_status_region ON public.cases (status, region_id);

-- Member tasks (task board — hot path)
CREATE INDEX IF NOT EXISTS idx_member_tasks_assigned_to ON public.member_tasks (assigned_to);
CREATE INDEX IF NOT EXISTS idx_member_tasks_assigned_status ON public.member_tasks (assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_member_tasks_status_due ON public.member_tasks (status, due_date)
  WHERE status IN ('pending', 'in_progress', 'overdue');

-- Notifications (dashboard badge, inbox)
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON public.notifications (recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_unread ON public.notifications (recipient_id, is_read)
  WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_created ON public.notifications (recipient_id, created_at DESC);

-- Blood donors (registry search)
CREATE INDEX IF NOT EXISTS idx_blood_donors_group_available ON public.blood_donors (blood_group, is_available);
CREATE INDEX IF NOT EXISTS idx_blood_donors_region ON public.blood_donors (region_id);

-- Distributions
CREATE INDEX IF NOT EXISTS idx_distributions_case_id ON public.distributions (case_id);
CREATE INDEX IF NOT EXISTS idx_distributions_campaign_id ON public.distributions (campaign_id);

ANALYZE public.members;
ANALYZE public.campaigns;
ANALYZE public.donations;
ANALYZE public.cases;
ANALYZE public.member_tasks;
ANALYZE public.notifications;
