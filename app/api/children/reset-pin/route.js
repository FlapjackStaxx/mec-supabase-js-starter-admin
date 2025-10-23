import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'
import { getAdminClient } from '../../../../lib/supabaseClient'
import crypto from 'crypto'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    const adminSupa = getAdminClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { child_id, new_pin } = body

    if (!child_id || !new_pin) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    if (new_pin.length !== 4 || !/^\d{4}$/.test(new_pin)) {
      return NextResponse.json({ error: 'PIN must be exactly 4 digits' }, { status: 400 })
    }

    // Verify the child belongs to this user's household
    const { data: child } = await supa
      .from('children')
      .select('household_id, households!inner(owner_id)')
      .eq('id', child_id)
      .single()

    if (!child || child.households.owner_id !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Hash the new PIN
    const pin_hash = crypto.createHash('sha256').update(new_pin).digest('hex')

    // Update the PIN
    const { error } = await adminSupa
      .from('children')
      .update({ pin_hash })
      .eq('id', child_id)

    if (error) {
      console.error('Error resetting PIN:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}