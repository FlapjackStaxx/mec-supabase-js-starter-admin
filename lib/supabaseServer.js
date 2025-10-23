// lib/supabaseServer.js
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * For Server Components (pages/layouts/helpers).
 * Next 16: cookies() is async; also you cannot modify cookies here.
 */
export async function getServerClient() {
  const cookieStore = await cookies()
  return createServerClient(url, anon, {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value
      },
      // no set/remove here (forbidden in Server Components)
    },
  })
}

/**
 * For Route Handlers (app/**route.js) and Server Actions only.
 * Here cookie writes are allowed.
 */
export async function getRouteClient() {
  const cookieStore = await cookies()
  return createServerClient(url, anon, {
    cookies: {
      get(name) {
        return cookieStore.get(name)?.value
      },
      set(name, value, options) {
        cookieStore.set(name, value, options)
      },
      remove(name, options) {
        cookieStore.set(name, '', { ...options, maxAge: 0 })
      },
    },
  })
}
