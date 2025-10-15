import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getAdminClient } from './supabaseClient'

// Server-side check: load session, verify in app_admins
export async function requireSuperAdmin() {
  const cookieStore = await cookies()
  
  // Create a server client to verify the session properly
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()
  const userId = session?.user?.id

  if (!userId) {
    throw new Error('Not authenticated')
  }

  // Now use admin client to check app_admins table
  const supa = getAdminClient()
  const { data: adminRow, error } = await supa
    .from('app_admins')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle()

  if (error || !adminRow || adminRow.role !== 'super_admin') {
    throw new Error('Forbidden: Super admin access required')
  }

  return { userId }
}