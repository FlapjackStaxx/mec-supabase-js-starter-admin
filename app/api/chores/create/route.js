import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    
    // Get current user
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user's household
    const { data: household } = await supa
      .from('households')
      .select('id')
      .eq('owner_id', session.user.id)
      .single()

    if (!household) {
      return NextResponse.json({ error: 'No household found' }, { status: 404 })
    }

    // Parse request body
    const body = await req.json()
    const { title, description, cadence, difficulty, value_points } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Insert chore
    const { data: chore, error } = await supa
      .from('chores')
      .insert({
        household_id: household.id,
        title: title.trim(),
        description: description?.trim() || null,
        cadence: cadence || 'daily',
        difficulty: difficulty || 2,
        value_points: value_points || 10,
        active: true,
        created_by: session.user.id
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating chore:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ chore }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}