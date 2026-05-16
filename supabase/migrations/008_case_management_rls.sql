-- ============================================================
-- DWF — Allow ameer & regional naib to assign/update cases in scope
-- Migration: 008_case_management_rls.sql
-- ============================================================

DROP POLICY IF EXISTS "cases_update_field" ON public.cases;

CREATE POLICY "cases_update_field" ON public.cases
  FOR UPDATE
  USING (
    get_my_role() = 'ameer'
    OR (
      get_my_role() = 'regional_naib'
      AND region_id IS NOT DISTINCT FROM get_my_region()
    )
    OR (
      get_my_role() = 'field_coordinator'
      AND (assigned_to = auth.uid() OR assigned_to IS NULL)
    )
  );
