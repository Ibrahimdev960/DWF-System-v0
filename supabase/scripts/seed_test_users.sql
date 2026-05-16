-- ============================================================
-- DWF — Seed test users (all roles) — Supabase SQL Editor
-- ============================================================
-- App login uses USERNAME only (maps to username@dwf.local internally).
--
-- | Username   | Password      | Role               | Approved | Notes              |
-- |------------|---------------|--------------------|----------|--------------------|
-- | ameer      | Dildar@8131   | ameer              | yes      | full admin         |
-- | finance    | Test@1234     | finance_secretary  | yes      | donations, reports |
-- | field      | Test@1234     | field_coordinator  | yes      | cases, distributions |
-- | committee  | Test@1234     | committee_member   | yes      | tasks, campaigns   |
-- | medical    | Test@1234     | medical_volunteer  | yes      | blood donors       |
-- | naib       | Test@1234     | regional_naib      | yes      | region management  |
-- | pending    | Test@1234     | committee_member   | NO       | approval flow test |
--
-- Safe to re-run (upserts auth + members).
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Regions (required for member.region_id)
INSERT INTO public.regions (id, name_en, name_ur) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rawalpindi', 'راولپنڈی'),
  ('22222222-2222-2222-2222-222222222222', 'Mansehra',   'مانسہرہ'),
  ('33333333-3333-3333-3333-333333333333', 'Karachi',    'کراچی'),
  ('44444444-4444-4444-4444-444444444444', 'Desal',      'دیسال'),
  ('55555555-5555-5555-5555-555555555555', 'Abbottabad', 'ایبٹ آباد')
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.dwf_upsert_test_user(
  p_username TEXT,
  p_password TEXT,
  p_full_name TEXT,
  p_phone TEXT,
  p_role TEXT,
  p_region_id UUID,
  p_is_approved BOOLEAN DEFAULT TRUE
) RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, extensions
AS $$
DECLARE
  v_user_id UUID;
  v_email TEXT := lower(trim(p_username)) || '@dwf.local';
  v_encrypted_pw TEXT;
BEGIN
  v_encrypted_pw := extensions.crypt(p_password, extensions.gen_salt('bf'));

  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) VALUES (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      v_email,
      v_encrypted_pw,
      NOW(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('username', lower(trim(p_username))),
      NOW(),
      NOW(),
      '', '', '', ''
    );

    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      v_user_id,
      v_user_id,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      v_user_id::text,
      NOW(),
      NOW(),
      NOW()
    );
  ELSE
    UPDATE auth.users
    SET
      encrypted_password = v_encrypted_pw,
      email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
      confirmation_token = '',
      email_change = '',
      email_change_token_new = '',
      recovery_token = '',
      raw_user_meta_data = jsonb_build_object('username', lower(trim(p_username))),
      updated_at = NOW()
    WHERE id = v_user_id;

    IF NOT EXISTS (
      SELECT 1 FROM auth.identities
      WHERE user_id = v_user_id AND provider = 'email'
    ) THEN
      INSERT INTO auth.identities (
        id, user_id, identity_data, provider, provider_id,
        last_sign_in_at, created_at, updated_at
      ) VALUES (
        v_user_id,
        v_user_id,
        jsonb_build_object('sub', v_user_id::text, 'email', v_email),
        'email',
        v_user_id::text,
        NOW(),
        NOW(),
        NOW()
      );
    END IF;
  END IF;

  INSERT INTO public.members (
    id, full_name_en, phone, role, region_id, is_approved
  ) VALUES (
    v_user_id, p_full_name, p_phone, p_role, p_region_id, p_is_approved
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name_en = EXCLUDED.full_name_en,
    phone = EXCLUDED.phone,
    role = EXCLUDED.role,
    region_id = EXCLUDED.region_id,
    is_approved = EXCLUDED.is_approved;

  RETURN v_user_id;
END;
$$;

-- Seed all test accounts
SELECT public.dwf_upsert_test_user(
  'ameer', 'Dildar@8131', 'Test Ameer', '+923000000001', 'ameer',
  '11111111-1111-1111-1111-111111111111', true
);

SELECT public.dwf_upsert_test_user(
  'finance', 'Test@1234', 'Test Finance Secretary', '+923000000002', 'finance_secretary',
  '11111111-1111-1111-1111-111111111111', true
);

SELECT public.dwf_upsert_test_user(
  'field', 'Test@1234', 'Test Field Coordinator', '+923000000003', 'field_coordinator',
  '22222222-2222-2222-2222-222222222222', true
);

SELECT public.dwf_upsert_test_user(
  'committee', 'Test@1234', 'Test Committee Member', '+923000000004', 'committee_member',
  '33333333-3333-3333-3333-333333333333', true
);

SELECT public.dwf_upsert_test_user(
  'medical', 'Test@1234', 'Test Medical Volunteer', '+923000000005', 'medical_volunteer',
  '55555555-5555-5555-5555-555555555555', true
);

SELECT public.dwf_upsert_test_user(
  'naib', 'Test@1234', 'Test Regional Naib', '+923000000006', 'regional_naib',
  '11111111-1111-1111-1111-111111111111', true
);

-- Not approved — sign in lands on /pending-approval
SELECT public.dwf_upsert_test_user(
  'pending', 'Test@1234', 'Test Pending User', '+923000000007', 'committee_member',
  '33333333-3333-3333-3333-333333333333', false
);

-- Summary
SELECT
  split_part(u.email, '@', 1) AS username,
  m.full_name_en,
  m.role,
  m.is_approved,
  r.name_en AS region
FROM auth.users u
JOIN public.members m ON m.id = u.id
LEFT JOIN public.regions r ON r.id = m.region_id
WHERE u.email LIKE '%@dwf.local'
ORDER BY m.role, username;

-- Optional: remove helper after seeding
-- DROP FUNCTION IF EXISTS public.dwf_upsert_test_user;
