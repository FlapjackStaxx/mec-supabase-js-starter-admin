// lib/adminGuard.js
import { notFound, redirect } from 'next/navigation'
import { getServerClient } from './supabaseServer'
import { getAdminClient } from './supabaseClient'

export async function requireUser({ redirectTo = '/login' } = {}) {
  const supa = await getServerClient()
  const { data: { user }, error } = await supa.auth.getUser()
  if (error || !user) {
    return redirect(redirectTo)
  }
  return { supa, user }
}

export async function requireSuperAdmin(opts = {}) {
  const {
    redirectTo = '/login?redirect=/admin',
    // optional fallbacks if you still keep a profiles table:
    table = 'profiles',       // change/remove if you don't use this
    roleColumn = 'role',
    expectedRole = 'SuperAdmin', // ← capitalized as requested
  } = opts

  const { supa, user } = await requireUser({ redirectTo })

  // 1) Auth metadata roles (capitalized match)
  const roles = Array.isArray(user.app_metadata?.roles) ? user.app_metadata.roles : []
  if (roles.includes(expectedRole)) {
    return { supa, user, source: 'auth' }
  }

  // 2) app_admins table (preferred DB source for superadmin)
  try {
    const adminSupa = getAdminClient() // service-role client (server-only)
    const { data: row } = await adminSupa
      .from('app_admins')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()
    if (row?.role === expectedRole) {
      return { supa, user, source: 'app_admins' }
    }
  } catch (_) {
    // ignore and fall through to optional profiles fallback
  }

  // 3) Optional profiles fallback if you still store a role there
  if (table && roleColumn) {
    const { data: row } = await supa
      .from(table)
      .select(roleColumn)
      .eq('id', user.id)
      .maybeSingle()
    if (row?.[roleColumn] === expectedRole) {
      return { supa, user, source: table }
    }
  }

  notFound()
}
