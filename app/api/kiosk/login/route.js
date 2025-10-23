import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'
import crypto from 'crypto'

export async function POST(req) {
  try {
    const body = await req.json()
    const { childId, pin } = body || {}
    
    if (!childId || !pin) {
      return NextResponse.json({ error: 'Missing childId or pin' }, { status: 400 })
    }

    const supa = getAdminClient()
    
    // Get child with pin_hash
    const { data: child, error } = await supa
      .from('children')
      .select('id, pin_hash, household_id')
      .eq('id', childId)
      .single()

    if (error || !child) {
      return NextResponse.json({ error: 'Child not found' }, { status: 404 })
    }

    // Hash the entered PIN and compare
    const enteredPinHash = crypto.createHash('sha256').update(pin).digest('hex')
    
    if (enteredPinHash !== child.pin_hash) {
      return NextResponse.json({ error: 'Invalid PIN' }, { status: 401 })
    }

    // PIN is correct - create a session token (optional, for now just return success)
    const expires = new Date(Date.now() + 1000 * 60 * 60).toISOString() // 1 hour
    const token = crypto.randomBytes(24).toString('hex')
    
    // Store session in child_sessions table
    await supa.from('child_sessions').insert({
      token,
      child_id: child.id,
      household_id: child.household_id,
      expires_at: expires
    })

    return NextResponse.json({ 
      success: true,
      token,
      expires_at: expires 
    })
  } catch (error) {
    console.error('Unexpected error in kiosk login:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}