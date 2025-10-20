import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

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

    const body = await req.json()
    const { childId, choreIds, dueDate } = body

    if (!childId || !choreIds || !Array.isArray(choreIds) || choreIds.length === 0) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 })
    }

    // Verify child belongs to this household
    const { data: child } = await supa
      .from('children')
      .select('id')
      .eq('id', childId)
      .eq('household_id', household.id)
      .single()

    if (!child) {
      return NextResponse.json({ error: 'Child not found' }, { status: 404 })
    }

    // Create assignments for each chore
    const assignments = choreIds.map(choreId => ({
      household_id: household.id,
      chore_id: choreId,
      child_id: childId,
      due_date: dueDate || new Date().toISOString().split('T')[0],
      status: 'assigned'
    }))

    const { data, error } = await supa
      .from('assignments')
      .insert(assignments)
      .select()

    if (error) {
      console.error('Error creating assignments:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ assignments: data }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}