-- ============================================================
-- DWF — Campaign collected_amount sync on donations
-- Migration: 006_increment_campaign_funds.sql
-- Run in Supabase SQL Editor after 001–005
-- ============================================================

-- Atomic increment (also used by the donation insert trigger)
CREATE OR REPLACE FUNCTION public.increment_campaign_funds(
  campaign_id uuid,
  amount numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF campaign_id IS NULL THEN
    RETURN;
  END IF;

  IF amount IS NULL OR amount <= 0 THEN
    RAISE EXCEPTION 'increment_campaign_funds: amount must be positive';
  END IF;

  UPDATE public.campaigns
  SET
    collected_amount_pkr = collected_amount_pkr + amount,
    updated_at = NOW()
  WHERE id = campaign_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'increment_campaign_funds: campaign not found (%)', campaign_id;
  END IF;
END;
$$;

COMMENT ON FUNCTION public.increment_campaign_funds(uuid, numeric) IS
  'Adds donation amount to campaigns.collected_amount_pkr. Called by donations trigger.';

GRANT EXECUTE ON FUNCTION public.increment_campaign_funds(uuid, numeric) TO authenticated;

-- Keep campaign totals in sync whenever a donation row is inserted
CREATE OR REPLACE FUNCTION public.trg_donation_apply_to_campaign()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.campaign_id IS NOT NULL THEN
    PERFORM public.increment_campaign_funds(NEW.campaign_id, NEW.amount_pkr);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS donations_apply_to_campaign ON public.donations;

CREATE TRIGGER donations_apply_to_campaign
  AFTER INSERT ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_donation_apply_to_campaign();

-- Repair totals for donations recorded before this migration
UPDATE public.campaigns c
SET
  collected_amount_pkr = COALESCE(
    (SELECT SUM(d.amount_pkr) FROM public.donations d WHERE d.campaign_id = c.id),
    0
  ),
  updated_at = NOW();
