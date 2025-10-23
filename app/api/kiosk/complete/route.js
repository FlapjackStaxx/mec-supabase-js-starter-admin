import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function POST(req) {
  try {
    const body = await req.json()
    const { assignmentId } = body

    if (!assignmentId) {
      return NextResponse.json({ error: 'assignmentId required' }, { status: 400 })
    }

    const supa = getAdminClient()

    // Mark assignment as completed
    const { data: assignment, error } = await supa
      .from('assignments')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', assignmentId)
      .select('child_id, chore_id, chores(value_points)')
      .single()

    if (error) {
      console.error('Error completing assignment:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Note: Points will be awarded when parent approves
    // For now, just mark as completed

    return NextResponse.json({ success: true, assignment })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}