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
    const { assignmentId } = body

    if (!assignmentId) {
      return NextResponse.json({ error: 'Assignment ID required' }, { status: 400 })
    }

    // Get assignment details
    const { data: assignment } = await supa
      .from('assignments')
      .select('household_id')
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

    // Reset assignment to assigned status
    await adminSupa
      .from('assignments')
      .update({
        status: 'assigned',
        completed_at: null
      })
      .eq('id', assignmentId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
