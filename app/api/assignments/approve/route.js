//app/api/assignments/approve/route.js
import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    const adminSupa = getAdminClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { assignmentId, chorePoints } = body

    if (!assignmentId) {
      return NextResponse.json({ error: 'Assignment ID required' }, { status: 400 })
    }

    // Get assignment details
    const { data: assignment } = await supa
      .from('assignments')
      .select('child_id, household_id, chore_id')
      .eq('id', assignmentId)
      .single()

    if (!assignment) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 })
    }

    // Verify household ownership
    const { data: household } = await supa
      .from('households')
      .select('id')
      .eq('id', assignment.household_id)
      .eq('owner_id', session.user.id)
      .single()

    if (!household) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Update assignment status
    await adminSupa
      .from('assignments')
      .update({
        status: 'approved',
        approved_at: new Date().toISOString()
      })
      .eq('id', assignmentId)

    // Award points to child
    const { data: child } = await adminSupa
      .from('children')
      .select('points')
      .eq('id', assignment.child_id)
      .single()

    const newPoints = (child?.points || 0) + (chorePoints || 0)

    await adminSupa
      .from('children')
      .update({ points: newPoints })
      .eq('id', assignment.child_id)

    // Update streak (optional - for gamification)
    const today = new Date().toISOString().split('T')[0]
    await adminSupa
      .from('streaks')
      .upsert({
        child_id: assignment.child_id,
        date: today,
        count: 1
      }, {
        onConflict: 'child_id,date',
        ignoreDuplicates: false
      })

    return NextResponse.json({ success: true, newPoints })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}