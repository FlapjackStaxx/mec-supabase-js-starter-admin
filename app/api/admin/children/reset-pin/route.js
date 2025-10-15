
import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'
import { requireSuperAdmin } from '../../../../lib/adminGuard'
import crypto from 'crypto'

export async function POST(req) {
  await requireSuperAdmin()
  const body = await req.json()
  const { child_id, new_pin } = body || {}
  if (!child_id || !new_pin) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  const pin_hash = crypto.createHash('sha256').update(new_pin).digest('hex')
  const supa = getAdminClient()
  const { error } = await supa.from('children').update({ pin_hash }).eq('id', child_id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ ok: true })
}
