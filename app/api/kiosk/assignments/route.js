import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const childId = searchParams.get('childId')

    if (!childId) {
      return NextResponse.json({ error: 'childId required' }, { status: 400 })
    }

    const supa = getAdminClient()

    // Get today's assignments for this child
    const today = new Date().toISOString().split('T')[0]
    
    const { data: assignments, error } = await supa
      .from('assignments')
      .select(`
        id,
        status,
        due_date,
        completed_at,
        chore:chores (
          id,
          title,
          description,
          value_points
        )
      `)
      .eq('child_id', childId)
      .lte('due_date', today)
      .order('created_at')

    if (error) {
      console.error('Error fetching assignments:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ assignments: assignments || [] })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}