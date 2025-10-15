import { NextResponse } from 'next/server'

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*'],
}

function hasSupabaseCookie(req) {
  const cookies = req.cookies.getAll()

  // Accept any of the following patterns:
  // - sb-<projectRef>-auth-token
  // - sb-<projectRef>-access-token
  // - sb-<projectRef>-refresh-token
  // - sb-access-token (legacy)
  // - sb-refresh-token (legacy)
  const wanted = /^(sb-(?:[^-]+)-(?:auth|access|refresh)-token|sb-(?:access|refresh)-token)$/

  return cookies.some(({ name, value }) => wanted.test(name) && !!value)
}

export function middleware(req) {
  if (!hasSupabaseCookie(req)) {
    const loginUrl = new URL('/login', req.nextUrl.origin)
    loginUrl.searchParams.set('redirect', req.nextUrl.pathname + req.nextUrl.search)
    return NextResponse.redirect(loginUrl)
  }
  return NextResponse.next()
}
