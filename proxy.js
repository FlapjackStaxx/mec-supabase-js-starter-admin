// proxy.js (project root)
import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export const config = {
  // Run proxy on protected areas + debug helpers
  matcher: ['/dashboard/:path*', '/admin/:path*', '/debug/:path*', '/api/debug-session/:path*', '/api/admin/:path*'],
}

export async function proxy(req) {
  const { pathname, search } = req.nextUrl

  let response = NextResponse.next({
    request: { headers: req.headers },
  })

  // Dev-only debug gating
  const DEBUG_ENABLED =
    process.env.NODE_ENV !== 'production' &&
    process.env.DEBUG_TOOLS === 'true'

  if (pathname.startsWith('/debug') || pathname.startsWith('/api/debug-session')) {
    if (!DEBUG_ENABLED) return new NextResponse('Not Found', { status: 404 })
    // If enabled, allow through without auth check
    return response
  }

  // Supabase SSR client wired to Next cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return req.cookies.get(name)?.value
        },
        set(name, value, options) {
          req.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: req.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name, options) {
          req.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: req.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  // ✅ Authoritative identity check
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    const loginUrl = new URL('/login', req.nextUrl.origin)
    loginUrl.searchParams.set('redirect', pathname + search)
    return NextResponse.redirect(loginUrl)
  }

  return response
}
