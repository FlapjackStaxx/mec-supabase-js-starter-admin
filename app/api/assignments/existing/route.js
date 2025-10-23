import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url)
    const childId = searchParams.get('childId')

    if (!childId) {
      return NextResponse.json({ error: 'childId required' }, { status: 400 })
    }

    const supa = await getServerClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all active assignments (assigned or completed, not approved) for this child
    const { data: assignments, error } = await supa
      .from('assignments')
      .select('chore_id')
      .eq('child_id', childId)
      .in('status', ['assigned', 'completed'])

    if (error) {
      console.error('Error fetching existing assignments:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Return just the chore IDs
    const choreIds = assignments?.map(a => a.chore_id) || []

    return NextResponse.json({ choreIds })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}