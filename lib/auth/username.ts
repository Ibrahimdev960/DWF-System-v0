/** Internal domain — users sign in with username only; no real email required */
const AUTH_EMAIL_DOMAIN = 'dwf.local'

export function normalizeUsername(raw: string): string {
  const u = raw.trim().toLowerCase().replace(/\s+/g, '')
  if (u.length < 3) {
    throw new Error('Username must be at least 3 characters')
  }
  if (!/^[a-z0-9._-]+$/.test(u)) {
    throw new Error('Use only letters, numbers, dots, hyphens, or underscores')
  }
  return u
}

/** Maps login username to Supabase Auth email (not shown to users) */
export function usernameToAuthEmail(username: string): string {
  return `${normalizeUsername(username)}@${AUTH_EMAIL_DOMAIN}`
}
