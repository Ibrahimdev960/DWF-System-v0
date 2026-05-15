-- ============================================================
-- DWF — Seed Data
-- Migration: 003_seed_data.sql
-- ============================================================

-- Regions
INSERT INTO regions (id, name_en, name_ur) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rawalpindi', 'راولپنڈی'),
  ('22222222-2222-2222-2222-222222222222', 'Mansehra',   'مانسہرہ'),
  ('33333333-3333-3333-3333-333333333333', 'Karachi',    'کراچی'),
  ('44444444-4444-4444-4444-444444444444', 'Desal',      'دیسال'),
  ('55555555-5555-5555-5555-555555555555', 'Abbottabad', 'ایبٹ آباد')
ON CONFLICT (id) DO NOTHING;

-- Note: Member records are created programmatically after auth.users signup.
-- Seed a sample campaign for testing:
-- INSERT INTO campaigns (title_en, title_ur, description_ur, target_families, target_amount_pkr, start_date, status)
-- VALUES ('Ramadan 2026', 'رمضان 2026', 'رمضان پیکج — 30 مستحق خاندانوں تک پہنچانا', 30, 300000, '2026-03-01', 'completed');
