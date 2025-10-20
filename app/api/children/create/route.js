import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'
import crypto from 'crypto'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    
    // Get current user
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's household
    const { data: household, error: householdError } = await supa
      .from('households')
      .select('id')
      .eq('owner_id', session.user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single()

    if (householdError || !household) {
      console.error('Household error:', householdError)
      return NextResponse.json({ 
        error: 'No household found. Please create a household first.',
        details: householdError?.message 
      }, { status: 404 })
    }

    // Parse request body
    const body = await req.json()
    const { name, avatar_url, theme, pin } = body

    if (!name || !pin) {
      return NextResponse.json({ error: 'Name and PIN are required' }, { status: 400 })
    }

    if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      return NextResponse.json({ error: 'PIN must be exactly 4 digits' }, { status: 400 })
    }

    // Hash the PIN
    const pin_hash = crypto.createHash('sha256').update(pin).digest('hex')

    // Insert child
    const { data: child, error } = await supa
      .from('children')
      .insert({
        household_id: household.id,
        name: name.trim(),
        avatar_url: avatar_url || '😊',
        theme: theme || 'blue',
        pin_hash,
        points: 0
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating child:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ child }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}