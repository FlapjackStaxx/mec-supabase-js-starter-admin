
import { cookies } from 'next/headers'
import { getBrowserClient, getAdminClient } from './supabaseClient'

// Server-side check: load session, verify in app_admins
export async function requireSuperAdmin() {
  const supa = getAdminClient() // server role
  const cookieStore = cookies()
  const accessToken = cookieStore.get('sb-access-token')?.value
  let userId = null
  try {
    if (accessToken) {
      const { data } = await supa.auth.getUser(accessToken)
      userId = data?.user?.id || null
    }
  } catch {}
  if (!userId) throw new Error('Not authenticated')

  const { data: adminRow, error } = await supa.from('app_admins').select('role').eq('user_id', userId).maybeSingle()
  if (error || !adminRow || adminRow.role !== 'super_admin') {
    throw new Error('Forbidden')
  }
  return { userId }
}
