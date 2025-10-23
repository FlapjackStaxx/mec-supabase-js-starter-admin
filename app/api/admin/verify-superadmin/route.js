// app/api/admin/verify-superadmin/route.js
import { NextResponse } from 'next/server'
import { getRouteClient } from '../../../../lib/supabaseServer'
import { getAdminClient } from '../../../../lib/supabaseClient'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const supa = await getRouteClient()
    const { data: { user }, error } = await supa.auth.getUser()
    if (error || !user) {
      return NextResponse.json({ isSuperAdmin: false }, { status: 401 })
    }

    // 1) Auth app_metadata roles (expects capitalized "SuperAdmin")
    const roles = Array.isArray(user.app_metadata?.roles) ? user.app_metadata.roles : []
    if (roles.includes('SuperAdmin')) {
      return NextResponse.json({ isSuperAdmin: true })
    }

    // 2) DB fallback: app_admins table with role "SuperAdmin"
    const adminSupa = getAdminClient() // service-role client (server-only)
    const { data: adminRow, error: adminErr } = await adminSupa
      .from('app_admins')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()

    if (adminErr) {
      console.error('verify-superadmin: app_admins query error', adminErr)
    }

    const isSuperAdmin = adminRow?.role === 'SuperAdmin'
    return NextResponse.json({ isSuperAdmin })
  } catch (err) {
    console.error('verify-superadmin error', err)
    return NextResponse.json({ isSuperAdmin: false }, { status: 500 })
  }
}
