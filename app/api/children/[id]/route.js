import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function GET(req, { params }) {
  try {
    const { id } = await params
    const supa = await getServerClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get child and verify ownership
    const { data: child, error } = await supa
      .from('children')
      .select('id, name, avatar_url, theme, points, household_id, households!inner(owner_id)')
      .eq('id', id)
      .single()

    if (error || !child) {
      return NextResponse.json({ error: 'Child not found' }, { status: 404 })
    }

    if (child.households.owner_id !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    // Remove sensitive household data before returning
    const { households, ...childData } = child

    return NextResponse.json({ child: childData })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}