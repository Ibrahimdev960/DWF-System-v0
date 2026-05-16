-- Ameer must see unapproved members for /admin/users approvals
CREATE POLICY "members_ameer_read_all" ON public.members
  FOR SELECT
  USING (get_my_role() = 'ameer');
