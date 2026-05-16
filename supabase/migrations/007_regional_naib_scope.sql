-- ============================================================
-- DWF — Regional naib: scope cases & distributions to own region
-- Migration: 007_regional_naib_scope.sql
-- Run in Supabase SQL Editor after 001–006
-- ============================================================

-- Cases: regional naib sees only their region
DROP POLICY IF EXISTS "cases_read_authorized" ON public.cases;
CREATE POLICY "cases_read_authorized" ON public.cases
  FOR SELECT
  USING (
    get_my_role() IN ('ameer', 'finance_secretary', 'field_coordinator')
    OR (
      get_my_role() = 'regional_naib'
      AND region_id IS NOT DISTINCT FROM get_my_region()
    )
  );

DROP POLICY IF EXISTS "cases_insert_field" ON public.cases;
CREATE POLICY "cases_insert_field" ON public.cases
  FOR INSERT
  WITH CHECK (
    get_my_role() IN ('ameer', 'field_coordinator')
    OR (
      get_my_role() = 'regional_naib'
      AND region_id IS NOT DISTINCT FROM get_my_region()
    )
  );

-- Distributions: regional naib scoped to own region
DROP POLICY IF EXISTS "distributions_read_authorized" ON public.distributions;
CREATE POLICY "distributions_read_authorized" ON public.distributions
  FOR SELECT
  USING (
    get_my_role() IN ('ameer', 'finance_secretary', 'field_coordinator')
    OR (
      get_my_role() = 'regional_naib'
      AND region_id IS NOT DISTINCT FROM get_my_region()
    )
  );

DROP POLICY IF EXISTS "distributions_insert_field" ON public.distributions;
CREATE POLICY "distributions_insert_field" ON public.distributions
  FOR INSERT
  WITH CHECK (
    get_my_role() IN ('ameer', 'field_coordinator')
    OR (
      get_my_role() = 'regional_naib'
      AND region_id IS NOT DISTINCT FROM get_my_region()
    )
  );
