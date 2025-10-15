
import { NextResponse } from 'next/server'
import { requireSuperAdmin } from '../../../../lib/adminGuard'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function POST(req) {
  await requireSuperAdmin()
  const form = await req.formData()
  const user_id = form.get('user_id')
  if (!user_id) return NextResponse.json({ error: 'user_id required' }, { status: 400 })

  const supa = getAdminClient()
  // Generate a password reset link (email recipient must exist)
  const { data, error } = await supa.auth.admin.generateLink({
    type: 'recovery',
    user_id
  })
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  // In a real app, you might email this manually or log to admin console.
  console.log('Password reset link:', data?.properties?.action_link)
  return NextResponse.json({ ok: true, action_link: data?.properties?.action_link })
}
