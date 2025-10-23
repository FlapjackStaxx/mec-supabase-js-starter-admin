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
    const { childId, choreIds } = body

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

    // Get chore details to determine cadence and frequency
    const { data: chores } = await supa
      .from('chores')
      .select('id, cadence, frequency')
      .in('id', choreIds)

    // Calculate due dates based on cadence and create assignments
    const today = new Date()
    const assignments = []

    for (const chore of chores) {
      const frequency = chore.frequency || 1
      
      // For daily chores with frequency > 1, create multiple assignments
      if (chore.cadence === 'daily') {
        for (let i = 0; i < frequency; i++) {
          assignments.push({
            household_id: household.id,
            chore_id: chore.id,
            child_id: childId,
            due_date: today.toISOString().split('T')[0],
            status: 'assigned',
            notes: frequency > 1 ? `${i + 1} of ${frequency}` : null
          })
        }
      } else if (chore.cadence === 'weekly') {
        // Due next Sunday (or today if it's Sunday)
        const dayOfWeek = today.getDay()
        const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek
        const dueDate = new Date(today)
        dueDate.setDate(today.getDate() + daysUntilSunday)
        
        assignments.push({
          household_id: household.id,
          chore_id: chore.id,
          child_id: childId,
          due_date: dueDate.toISOString().split('T')[0],
          status: 'assigned'
        })
      } else if (chore.cadence === 'monthly') {
        // Due at end of month
        const dueDate = new Date(today.getFullYear(), today.getMonth() + 1, 0)
        
        assignments.push({
          household_id: household.id,
          chore_id: chore.id,
          child_id: childId,
          due_date: dueDate.toISOString().split('T')[0],
          status: 'assigned'
        })
      }
    }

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