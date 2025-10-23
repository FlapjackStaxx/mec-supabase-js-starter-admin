import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function GET() {
  try {
    const supa = await getServerClient()
    const adminSupa = getAdminClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ isSuperAdmin: false })
    }

    // Check if user is in app_admins table with super_admin role
    const { data: adminRow } = await adminSupa
      .from('app_admins')
      .select('role')
      .eq('user_id', session.user.id)
      .maybeSingle()

    const isSuperAdmin = adminRow?.role === 'super_admin'

    return NextResponse.json({ isSuperAdmin })
  } catch (error) {
    console.error('Error verifying super admin:', error)
    return NextResponse.json({ isSuperAdmin: false })
  }
}