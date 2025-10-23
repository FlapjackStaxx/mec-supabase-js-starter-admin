import { NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'

export async function GET(request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          get(name) {
            return request.cookies.get(name)?.value
          },
          set(name, value, options) {
            // Not used in GET handler
          },
          remove(name, options) {
            // Not used in GET handler
          },
        },
      }
    )

    await supabase.auth.exchangeCodeForSession(code)
  }

  // Check if user has a household, if not redirect to onboarding
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return request.cookies.get(name)?.value
        },
        set(name, value, options) {
          // Not used
        },
        remove(name, options) {
          // Not used
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  
  if (session) {
    const { data: household } = await supabase
      .from('households')
      .select('id')
      .eq('owner_id', session.user.id)
      .maybeSingle()

    if (!household) {
      return NextResponse.redirect(new URL('/onboarding', requestUrl.origin))
    }
  }

  return NextResponse.redirect(new URL('/dashboard', requestUrl.origin))
}