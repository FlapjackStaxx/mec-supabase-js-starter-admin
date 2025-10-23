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
      return NextResponse.json({ children: [] })
    }

    const { data: children, error } = await supa
      .from('children')
      .select('id, name, avatar_url, theme, points')
      .eq('household_id', household.id)
      .order('name')

    if (error) {
      console.error('Error fetching children:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ children: children || [] })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}