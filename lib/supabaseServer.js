// lib/supabaseServer.js
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

export async function getServerClient() {
  const cookieStore = await cookies() // 👈 Next.js 15: async
  const url  = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  return createServerClient(url, anon, {
    cookies: {
      get: (name) => cookieStore.get(name)?.value,
      set: (name, value, options) => {
        cookieStore.set(name, value, options)
      },
      remove: (name, options) => {
        cookieStore.set(name, '', { ...options, maxAge: 0 })
      },
    },
  })
}
