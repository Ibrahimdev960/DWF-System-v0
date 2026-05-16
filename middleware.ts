import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'

const PUBLIC_ROUTES = [
  '/login',
  '/onboarding',
  '/pending-approval',
  '/forgot-password',
  '/reset-password',
]

function isRefreshTokenError(message?: string, code?: string) {
  return (
    code === 'refresh_token_not_found' ||
    message?.includes('Refresh Token') ||
    message?.includes('refresh_token')
  )
}

export async function middleware(req: NextRequest) {
  let response = NextResponse.next({ request: req })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return req.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value))
          response = NextResponse.next({ request: req })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const path = req.nextUrl.pathname
  const isPublic = PUBLIC_ROUTES.some(r => path.startsWith(r))

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error && isRefreshTokenError(error.message, error.code)) {
    await supabase.auth.signOut()
    if (!isPublic) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
    return response
  }

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL('/login', req.url))
  }

  if (user && !isPublic) {
    const { data: member } = await supabase
      .from('members')
      .select('is_approved, role')
      .eq('id', user.id)
      .single()

    if (!member) {
      return NextResponse.redirect(new URL('/onboarding', req.url))
    }

    if (!member.is_approved && !path.startsWith('/pending-approval')) {
      return NextResponse.redirect(new URL('/pending-approval', req.url))
    }

    if (path.startsWith('/admin') && member.role !== 'ameer') {
      return NextResponse.redirect(new URL('/', req.url))
    }
  }

  if (user && isPublic && path === '/login') {
    return NextResponse.redirect(new URL('/', req.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|api|sw.js).*)'],
}
