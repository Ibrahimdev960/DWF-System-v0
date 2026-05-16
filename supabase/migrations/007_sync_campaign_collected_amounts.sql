-- Sync campaigns.collected_amount_pkr from donations + distributions (Ramadan uses distributions only).
UPDATE public.campaigns c
SET
  collected_amount_pkr = COALESCE(
    (SELECT SUM(d.amount_pkr) FROM public.donations d WHERE d.campaign_id = c.id),
    0
  ) + COALESCE(
    (SELECT SUM(d2.amount_pkr) FROM public.distributions d2 WHERE d2.campaign_id = c.id),
    0
  ),
  updated_at = NOW();
