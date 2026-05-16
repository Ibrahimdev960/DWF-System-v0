-- ============================================================
-- DWF — Create Ameer login + member (run in Supabase SQL Editor)
-- Login: username  ameer
--        password  Dildar@8131   ← change v_password below if needed
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Regions
INSERT INTO public.regions (id, name_en, name_ur) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Rawalpindi', 'راولپنڈی'),
  ('22222222-2222-2222-2222-222222222222', 'Mansehra',   'مانسہرہ'),
  ('33333333-3333-3333-3333-333333333333', 'Karachi',    'کراچی'),
  ('44444444-4444-4444-4444-444444444444', 'Desal',      'دیسال'),
  ('55555555-5555-5555-5555-555555555555', 'Abbottabad', 'ایبٹ آباد')
ON CONFLICT (id) DO NOTHING;

DO $$
DECLARE
  v_user_id UUID;
  v_email TEXT := 'ameer@dwf.local';
  v_password TEXT := 'Dildar@8131';
  v_encrypted_pw TEXT;
BEGIN
  v_encrypted_pw := extensions.crypt(v_password, extensions.gen_salt('bf'));

  SELECT id INTO v_user_id FROM auth.users WHERE email = v_email;

  IF v_user_id IS NULL THEN
    v_user_id := gen_random_uuid();

    INSERT INTO auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) VALUES (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      v_email,
      v_encrypted_pw,
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{"username":"ameer"}',
      NOW(),
      NOW(),
      '',
      '',
      '',
      ''
    );

    INSERT INTO auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      v_user_id,
      v_user_id,
      format('{"sub": "%s", "email": "%s"}', v_user_id, v_email)::jsonb,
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
      updated_at = NOW()
    WHERE id = v_user_id;
  END IF;

  INSERT INTO public.members (
    id,
    full_name_en,
    full_name_ur,
    phone,
    role,
    region_id,
    is_approved
  ) VALUES (
    v_user_id,
    'Ameer',
    NULL,
    '+923000000001',
    'ameer',
    '11111111-1111-1111-1111-111111111111',
    true
  )
  ON CONFLICT (id) DO UPDATE SET
    role = 'ameer',
    is_approved = true,
    full_name_en = EXCLUDED.full_name_en,
    phone = EXCLUDED.phone,
    region_id = EXCLUDED.region_id;
END $$;

-- Verify
SELECT u.email, m.full_name_en, m.role, m.is_approved
FROM auth.users u
JOIN public.members m ON m.id = u.id
WHERE u.email = 'ameer@dwf.local';
