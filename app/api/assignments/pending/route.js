import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function GET() {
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
      return NextResponse.json({ assignments: [] })
    }

    const { data: assignments, error } = await supa
      .from('assignments')
      .select(`
        id,
        due_date,
        completed_at,
        status,
        child:children (
          id,
          name,
          avatar_url
        ),
        chore:chores (
          id,
          title,
          description,
          value_points
        )
      `)
      .eq('household_id', household.id)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })

    if (error) {
      console.error('Error fetching pending assignments:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ assignments: assignments || [] })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}