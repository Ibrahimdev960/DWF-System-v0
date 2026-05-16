-- ============================================================
-- دلدار ویلفیئر فاؤنڈیشن — مرکزی خزانہ (عبدالحمید کی رپورٹ)
-- ============================================================
-- سپریم SQL Editor — پہلے migrations 001–009 + seed_test_users
--
-- رپورٹ سے مکمل مطابقت:
--   الف) 9 عطیہ کنندہ  = 20,500
--   ب) 8 عطیہ کنندہ  = 67,000
--   ج) 9 عطیہ کنندہ  = 17,000
--   کل جمع            = 104,500
--   رمضان 19 مستفید  = 200,000
-- ============================================================

INSERT INTO public.regions (id, name_en, name_ur) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rawalpindi', 'راولپنڈی'),
  ('22222222-2222-2222-2222-222222222222', 'Mansehra',   'مانسہرہ'),
  ('33333333-3333-3333-3333-333333333333', 'Karachi',    'کراچی'),
  ('44444444-4444-4444-4444-444444444444', 'Desal',      'دیسال'),
  ('55555555-5555-5555-5555-555555555555', 'Abbottabad', 'ایبٹ آباد')
ON CONFLICT (id) DO NOTHING;

DO $$
DECLARE
  v_recorder UUID;
  v_camp_meeting UUID := 'b1000001-0001-4001-8001-000000000001';
  v_camp_karachi UUID := 'b1000001-0001-4001-8001-000000000002';
  v_camp_hamad   UUID := 'b1000001-0001-4001-8001-000000000003';
  v_camp_ramadan UUID := 'b1000001-0001-4001-8001-000000000004';
  v_r_rawalpindi UUID := '11111111-1111-1111-1111-111111111111';
  v_r_mansehra   UUID := '22222222-2222-2222-2222-222222222222';
  v_r_karachi    UUID := '33333333-3333-3333-3333-333333333333';
  v_r_desal      UUID := '44444444-4444-4444-4444-444444444444';
  v_r_abbottabad UUID := '55555555-5555-5555-5555-555555555555';
  v_meeting NUMERIC;
  v_karachi NUMERIC;
  v_hamad NUMERIC;
  v_sum_donations NUMERIC;
  v_sum_dist NUMERIC;
  v_cnt INT;
BEGIN
  SELECT id INTO v_recorder
  FROM public.members
  WHERE role IN ('ameer', 'finance_secretary') AND is_approved = true
  ORDER BY CASE role WHEN 'finance_secretary' THEN 0 ELSE 1 END
  LIMIT 1;

  IF v_recorder IS NULL THEN
    RAISE EXCEPTION 'پہلے seed_test_users.sql چلائیں (ameer یا finance ضروری)';
  END IF;

  DELETE FROM public.donations WHERE receipt_number LIKE 'DWF-CTR-2026-%';
  DELETE FROM public.distributions WHERE notes LIKE '%[مرکزی خزانہ رپورٹ]%';
  DELETE FROM public.campaigns
  WHERE id IN (v_camp_meeting, v_camp_karachi, v_camp_hamad, v_camp_ramadan);

  INSERT INTO public.campaigns (
    id, title_en, title_ur, description_ur,
    target_families, target_amount_pkr, collected_amount_pkr, families_helped,
    start_date, end_date, status, region_id, created_by
  ) VALUES
  (v_camp_meeting, 'Meeting 15 May 2026', 'الف) میٹنگ ۱۵ مئی ۲۰۲۶', 'کل ۲۰,۵۰۰ روپے', 9, 20500, 0, 0, '2026-05-15', NULL, 'completed', NULL, v_recorder),
  (v_camp_karachi, 'Karachi Wing Collection', 'ب) کراچی ونگ پہلے سے جمع', 'کل ۶۷,۰۰۰ روپے — مرکزی خزانہ (الگ فنڈ ملک عقیل کے پاس نہیں)', 8, 67000, 0, 0, '2026-01-01', NULL, 'completed', v_r_karachi, v_recorder),
  (v_camp_hamad, 'Allama Hamad Channel', 'ج) علامہ حماد صاحب کو بھیجی گئی رقم', 'کل ۱۷,۰۰۰ روپے — رپورٹ کے مطابق مرکزی جمع میں شامل', 9, 17000, 0, 0, '2026-01-01', NULL, 'completed', NULL, v_recorder),
  (v_camp_ramadan, 'Ramadan Distribution', '۲) رمضان المبارک تقسیم', 'کل ۲,۰۰,۰۰۰ روپے — امدادی تقسیم (عطیہ نہیں)', 19, 200000, 0, 19, '2026-03-01', '2026-04-30', 'completed', NULL, v_recorder);

  -- ─── الف) میٹنگ ۱۵ مئی ۲۰۲۶ — 9 rows ───
  INSERT INTO public.donations (campaign_id, amount_pkr, channel, donor_name, region_id, receipt_number, notes, recorded_by, donated_at) VALUES
  (v_camp_meeting,  5000, 'cash', 'محترم جناب صوفی ایوب اعوان',         NULL, 'DWF-CTR-2026-M01', 'الف-1: محترم جناب صوفی ایوب اعوان — 5,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  5000, 'cash', 'محترم جناب ملک گلزیب اعوان',         NULL, 'DWF-CTR-2026-M02', 'الف-2: محترم جناب ملک گلزیب اعوان — 5,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  3000, 'cash', 'محترم جناب ملک شبیر احمد اعوان',     NULL, 'DWF-CTR-2026-M03', 'الف-3: محترم جناب ملک شبیر احمد اعوان — 3,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  2000, 'cash', 'محترم جناب ملک عدیل اعوان',          NULL, 'DWF-CTR-2026-M04', 'الف-4: محترم جناب ملک عدیل اعوان — 2,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  2000, 'cash', 'محترم جناب ملک بشارت اعوان',         NULL, 'DWF-CTR-2026-M05', 'الف-5: محترم جناب ملک بشارت اعوان — 2,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  1000, 'cash', 'محترم جناب ملک صدیق اعوان',          NULL, 'DWF-CTR-2026-M06', 'الف-6: محترم جناب ملک صدیق اعوان — 1,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  1000, 'cash', 'محترم جناب گل باز اعوان',            NULL, 'DWF-CTR-2026-M07', 'الف-7: محترم جناب گل باز اعوان — 1,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,  1000, 'cash', 'محترم جناب حاجی گلستان اعوان',       NULL, 'DWF-CTR-2026-M08', 'الف-8: محترم جناب حاجی گلستان اعوان — 1,000', v_recorder, '2026-05-15'),
  (v_camp_meeting,   500, 'cash', 'محترم جناب غلام مصطفیٰ اعوان',       NULL, 'DWF-CTR-2026-M09', 'الف-9: محترم جناب غلام مصطفیٰ اعوان — 500', v_recorder, '2026-05-15');

  -- ─── ب) کراچی ونگ — 8 rows ───
  INSERT INTO public.donations (campaign_id, amount_pkr, channel, donor_name, region_id, receipt_number, notes, recorded_by, donated_at) VALUES
  (v_camp_karachi, 10000, 'cash', 'عبدالحمید',                              v_r_karachi, 'DWF-CTR-2026-K01', 'ب-1: عبدالحمید — 10,000', v_recorder, '2026-01-10'),
  (v_camp_karachi, 10000, 'cash', 'ملک وحید ولد عبدالرؤف مرحوم',            v_r_karachi, 'DWF-CTR-2026-K02', 'ب-2: ملک وحید ولد عبدالرؤف مرحوم — 10,000', v_recorder, '2026-01-10'),
  (v_camp_karachi, 10000, 'cash', 'ملک ریاض ولد حاجی سلطان مرحوم',          v_r_karachi, 'DWF-CTR-2026-K03', 'ب-3: ملک ریاض ولد حاجی سلطان مرحوم — 10,000', v_recorder, '2026-01-10'),
  (v_camp_karachi, 20000, 'cash', 'ملک عقیل اعوان ولد محمد نذیر',           v_r_karachi, 'DWF-CTR-2026-K04', 'ب-4: ملک عقیل اعوان ولد محمد نذیر — 20,000', v_recorder, '2026-01-10'),
  (v_camp_karachi,  5000, 'cash', 'ملک اسماعیل ولد محمد نذیر',              v_r_karachi, 'DWF-CTR-2026-K05', 'ب-5: ملک اسماعیل ولد محمد نذیر — 5,000', v_recorder, '2026-01-10'),
  (v_camp_karachi,  5000, 'cash', 'فضل رازق ولد محمد عارف',                 v_r_karachi, 'DWF-CTR-2026-K06', 'ب-6: فضل رازق ولد محمد عارف — 5,000', v_recorder, '2026-01-10'),
  (v_camp_karachi,  5000, 'cash', 'ملک ممتاز ولد حاجی سلطان مرحوم',        v_r_karachi, 'DWF-CTR-2026-K07', 'ب-7: ملک ممتاز ولد حاجی سلطان مرحوم — 5,000', v_recorder, '2026-01-10'),
  (v_camp_karachi,  2000, 'cash', 'ملک صفدر ولد میر افضل مرحوم',            v_r_karachi, 'DWF-CTR-2026-K08', 'ب-8: ملک صفدر ولد میر افضل مرحوم — 2,000', v_recorder, '2026-01-10');

  -- ─── ج) علامہ حماد — 9 rows (نام رپورٹ کے مطابق مکمل) ───
  INSERT INTO public.donations (campaign_id, amount_pkr, channel, donor_name, region_id, receipt_number, notes, recorded_by, donated_at) VALUES
  (v_camp_hamad, 5000, 'cash', 'ملک وحید ولد عبدالرؤف مرحوم کراچی',                    v_r_karachi,  'DWF-CTR-2026-H01', 'ج-1: ملک وحید ولد عبدالرؤف مرحوم کراچی — 5,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 5000, 'cash', 'حاجی عبدالوحید ولد عزیز الرحمن مرحوم مانسہرہ',        v_r_mansehra, 'DWF-CTR-2026-H02', 'ج-2: حاجی عبدالوحید ولد عزیز الرحمن مرحوم مانسہرہ — 5,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'عبدالحمید کراچی',                                      v_r_karachi,  'DWF-CTR-2026-H03', 'ج-3: عبدالحمید کراچی — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'ملک لیاقت ولد ملک محمد صدیق مانسہرہ',                  v_r_mansehra, 'DWF-CTR-2026-H04', 'ج-4: ملک لیاقت ولد ملک محمد صدیق مانسہرہ — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'ملک وقاص ولد ملک گلزیب اعوان مانسہرہ',                 v_r_mansehra, 'DWF-CTR-2026-H05', 'ج-5: ملک وقاص ولد ملک گلزیب اعوان مانسہرہ — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'حاجی گلستان اعوان مانسہرہ',                            v_r_mansehra, 'DWF-CTR-2026-H06', 'ج-6: حاجی گلستان اعوان مانسہرہ — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'فضل رازق ولد محمد عارف کراچی',                         v_r_karachi,  'DWF-CTR-2026-H07', 'ج-7: فضل رازق ولد محمد عارف کراچی — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'ملک عقیل اعوان ولد ملک نذیر کراچی',                    v_r_karachi,  'DWF-CTR-2026-H08', 'ج-8: ملک عقیل اعوان ولد ملک نذیر کراچی — 1,000', v_recorder, '2026-02-01'),
  (v_camp_hamad, 1000, 'cash', 'ملک ممتاز ولد حاجی سلطان مرحوم کراچی',                 v_r_karachi,  'DWF-CTR-2026-H09', 'ج-9: ملک ممتاز ولد حاجی سلطان مرحوم کراچی — 1,000', v_recorder, '2026-02-01');

  -- ─── ۲) رمضان تقسیم — 19 rows (مستفید کا نام notes میں مکمل) ───
  INSERT INTO public.distributions (campaign_id, amount_pkr, region_id, distributed_at, notes, logged_by) VALUES
  (v_camp_ramadan, 35000, v_r_rawalpindi, '2026-03-20', '[مرکزی خزانہ رپورٹ] رمضان-1: خورشید صاحب، اسلام آباد — 35,000', v_recorder),
  (v_camp_ramadan, 23000, v_r_rawalpindi, '2026-03-20', '[مرکزی خزانہ رپورٹ] رمضان-2: الحاج خلیفہ مقبول الرحمن صاحب — 23,000', v_recorder),
  (v_camp_ramadan, 35000, v_r_karachi,    '2026-03-21', '[مرکزی خزانہ رپورٹ] رمضان-3: عبدالحمید، کراچی — 35,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_karachi,    '2026-03-21', '[مرکزی خزانہ رپورٹ] رمضان-4: وحید ولد عبدالرؤف مرحوم، کراچی — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_karachi,    '2026-03-21', '[مرکزی خزانہ رپورٹ] رمضان-5: ملک عقیل اعوان ولد محمد نذیر، کراچی — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_karachi,    '2026-03-21', '[مرکزی خزانہ رپورٹ] رمضان-6: ملک ریاض ولد حاجی سلطان مرحوم، کراچی — 10,000', v_recorder),
  (v_camp_ramadan,  2000, v_r_karachi,    '2026-03-22', '[مرکزی خزانہ رپورٹ] رمضان-7: فضل رازق ولد محمد عارف، کراچی — 2,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_mansehra,   '2026-03-22', '[مرکزی خزانہ رپورٹ] رمضان-8: ملک گلزیب اعوان، مانسہرہ — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_mansehra,   '2026-03-22', '[مرکزی خزانہ رپورٹ] رمضان-9: ملک لیاقت ولد محمد صدیق، مانسہرہ — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_mansehra,   '2026-03-23', '[مرکزی خزانہ رپورٹ] رمضان-10: ایس پی سلیمان خان، مانسہرہ — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_mansehra,   '2026-03-23', '[مرکزی خزانہ رپورٹ] رمضان-11: حاجی عبدالوحید، مانسہرہ — 10,000', v_recorder),
  (v_camp_ramadan,  5000, v_r_mansehra,   '2026-03-23', '[مرکزی خزانہ رپورٹ] رمضان-12: ملک عدیل ولد ملک عظیم مرحوم، مانسہرہ — 5,000', v_recorder),
  (v_camp_ramadan,  3000, v_r_mansehra,   '2026-03-24', '[مرکزی خزانہ رپورٹ] رمضان-13: ابراہیم ولد داؤد احمد، مانسہرہ — 3,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_abbottabad, '2026-03-24', '[مرکزی خزانہ رپورٹ] رمضان-14: حاجی الطاف ولد شفیق الرحمن، ایبٹ آباد — 10,000', v_recorder),
  (v_camp_ramadan, 10000, v_r_mansehra,   '2026-03-25', '[مرکزی خزانہ رپورٹ] رمضان-15: شاہد ایوب، مانسہرہ — 10,000', v_recorder),
  (v_camp_ramadan,  1000, v_r_mansehra,   '2026-03-25', '[مرکزی خزانہ رپورٹ] رمضان-16: فدا حسین ولد شبیر احمد، مانسہرہ — 1,000', v_recorder),
  (v_camp_ramadan,  1000, v_r_mansehra,   '2026-03-26', '[مرکزی خزانہ رپورٹ] رمضان-17: محمد سعد — 1,000', v_recorder),
  (v_camp_ramadan,  1000, v_r_mansehra,   '2026-03-26', '[مرکزی خزانہ رپورٹ] رمضان-18: محمد اسد — 1,000', v_recorder),
  (v_camp_ramadan,  4000, v_r_desal,      '2026-03-27', '[مرکزی خزانہ رپورٹ] رمضان-19: شہزاد احمد ولد عبدالقیوم مرحوم، دیسال — 4,000', v_recorder);

  UPDATE public.campaigns c
  SET collected_amount_pkr = COALESCE((SELECT SUM(d.amount_pkr) FROM public.donations d WHERE d.campaign_id = c.id), 0)
    + COALESCE((SELECT SUM(d.amount_pkr) FROM public.distributions d WHERE d.campaign_id = c.id), 0),
      updated_at = NOW()
  WHERE c.id IN (v_camp_meeting, v_camp_karachi, v_camp_hamad, v_camp_ramadan);

  SELECT COALESCE(SUM(amount_pkr), 0) INTO v_meeting FROM public.donations WHERE campaign_id = v_camp_meeting;
  SELECT COALESCE(SUM(amount_pkr), 0) INTO v_karachi FROM public.donations WHERE campaign_id = v_camp_karachi;
  SELECT COALESCE(SUM(amount_pkr), 0) INTO v_hamad FROM public.donations WHERE campaign_id = v_camp_hamad;
  SELECT COALESCE(SUM(amount_pkr), 0) INTO v_sum_donations FROM public.donations WHERE receipt_number LIKE 'DWF-CTR-2026-%';
  SELECT COALESCE(SUM(amount_pkr), 0) INTO v_sum_dist FROM public.distributions WHERE notes LIKE '%[مرکزی خزانہ رپورٹ]%';

  SELECT COUNT(*) INTO v_cnt FROM public.donations WHERE campaign_id = v_camp_meeting;
  IF v_cnt <> 9 THEN RAISE EXCEPTION 'الف) تعداد غلط: % (متوقع 9)', v_cnt; END IF;
  SELECT COUNT(*) INTO v_cnt FROM public.donations WHERE campaign_id = v_camp_karachi;
  IF v_cnt <> 8 THEN RAISE EXCEPTION 'ب) تعداد غلط: % (متوقع 8)', v_cnt; END IF;
  SELECT COUNT(*) INTO v_cnt FROM public.donations WHERE campaign_id = v_camp_hamad;
  IF v_cnt <> 9 THEN RAISE EXCEPTION 'ج) تعداد غلط: % (متوقع 9)', v_cnt; END IF;
  SELECT COUNT(*) INTO v_cnt FROM public.distributions WHERE campaign_id = v_camp_ramadan;
  IF v_cnt <> 19 THEN RAISE EXCEPTION 'رمضان تعداد غلط: % (متوقع 19)', v_cnt; END IF;

  IF v_meeting <> 20500 THEN RAISE EXCEPTION 'الف) رقم غلط: %', v_meeting; END IF;
  IF v_karachi <> 67000 THEN RAISE EXCEPTION 'ب) رقم غلط: %', v_karachi; END IF;
  IF v_hamad <> 17000 THEN RAISE EXCEPTION 'ج) رقم غلط: %', v_hamad; END IF;
  IF v_sum_donations <> 104500 THEN RAISE EXCEPTION 'کل جمع غلط: %', v_sum_donations; END IF;
  IF v_sum_dist <> 200000 THEN RAISE EXCEPTION 'رمضان کل غلط: %', v_sum_dist; END IF;

  RAISE NOTICE '✓ مکمل — 26 عطیہ + 19 تقسیم | جمع 104500 | رمضان 200000';
END $$;

-- ─── مکمل فہرست (رپورٹ سے ملائیں) ───
SELECT 'عطیات' AS قسم, d.receipt_number AS نمبر, d.donor_name AS نام, d.amount_pkr AS روپے, d.notes AS تفصیل
FROM public.donations d
WHERE d.receipt_number LIKE 'DWF-CTR-2026-%'
ORDER BY d.receipt_number;

SELECT 'تقسیم' AS قسم, d.notes AS نام_و_مقام, d.amount_pkr AS روپے
FROM public.distributions d
WHERE d.notes LIKE '%[مرکزی خزانہ رپورٹ]%'
ORDER BY d.notes;

SELECT c.title_ur, c.collected_amount_pkr AS جمع, c.target_amount_pkr AS ہدف
FROM public.campaigns c
WHERE c.id IN (
  'b1000001-0001-4001-8001-000000000001',
  'b1000001-0001-4001-8001-000000000002',
  'b1000001-0001-4001-8001-000000000003',
  'b1000001-0001-4001-8001-000000000004'
);
