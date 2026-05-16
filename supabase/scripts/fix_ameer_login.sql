-- ============================================================
-- FIX: "Database error querying schema" on login
-- Cause: auth.users token columns were NULL (SQL insert bug)
-- Run once, then sign in: ameer / Dildar@8131
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

UPDATE auth.users
SET
  confirmation_token = '',
  email_change = '',
  email_change_token_new = '',
  recovery_token = '',
  email_confirmed_at = COALESCE(email_confirmed_at, NOW()),
  encrypted_password = extensions.crypt('Dildar@8131', extensions.gen_salt('bf')),
  updated_at = NOW()
WHERE email = 'ameer@dwf.local';

-- Ensure identity exists (email provider)
INSERT INTO auth.identities (
  id,
  user_id,
  identity_data,
  provider,
  provider_id,
  last_sign_in_at,
  created_at,
  updated_at
)
SELECT
  u.id,
  u.id,
  format('{"sub": "%s", "email": "%s"}', u.id, u.email)::jsonb,
  'email',
  u.id::text,
  NOW(),
  NOW(),
  NOW()
FROM auth.users u
WHERE u.email = 'ameer@dwf.local'
  AND NOT EXISTS (
    SELECT 1 FROM auth.identities i
    WHERE i.user_id = u.id AND i.provider = 'email'
  );

SELECT id, email, email_confirmed_at,
  confirmation_token IS NOT NULL AS has_confirmation_token
FROM auth.users
WHERE email = 'ameer@dwf.local';
