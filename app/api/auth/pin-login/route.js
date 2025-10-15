
import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'
import crypto from 'crypto'

export async function POST(req) {
  const body = await req.json()
  const { childId, pin } = body || {}
  if (!childId || !pin) return NextResponse.json({ error: 'Missing' }, { status: 400 })

  const supa = getAdminClient()
  const { data: child, error } = await supa.from('children').select('id, pin_hash, household_id').eq('id', childId).single()
  if (error || !child) return NextResponse.json({ error: 'Child not found' }, { status: 404 })

  // Simple bcrypt-like check placeholder – use argon2/bcrypt in a function
  const ok = crypto.createHash('sha256').update(pin).digest('hex') === child.pin_hash
  if (!ok) return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })

  const expires = new Date(Date.now() + 1000 * 60 * 60).toISOString()
  const token = crypto.randomBytes(24).toString('hex')
  await supa.from('child_sessions').insert({ token, child_id: child.id, household_id: child.household_id, expires_at: expires })
  return NextResponse.json({ token, expires_at: expires })
}
