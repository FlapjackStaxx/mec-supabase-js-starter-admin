import { NextResponse } from 'next/server'
import { getServerClient } from '../../../../lib/supabaseServer'
import { getAdminClient } from '../../../../lib/supabaseClient'
import { seedDefaultChores, seedDefaultRewards } from '../../../../lib/defaultChores'

export async function POST(req) {
  try {
    const supa = await getServerClient()
    const adminSupa = getAdminClient()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user already has a household
    const { data: existingHouseholds } = await supa
      .from('households')
      .select('id')
      .eq('owner_id', session.user.id)

    if (existingHouseholds && existingHouseholds.length > 0) {
      return NextResponse.json({ 
        error: 'Household already exists',
        household: existingHouseholds[0] 
      }, { status: 400 })
    }

    const body = await req.json()
    const { householdName } = body

    if (!householdName) {
      return NextResponse.json({ error: 'Household name required' }, { status: 400 })
    }

    // Create household
    const { data: household, error: householdError } = await adminSupa
      .from('households')
      .insert({
        name: householdName.trim(),
        owner_id: session.user.id
      })
      .select()
      .single()

    if (householdError) {
      console.error('Error creating household:', householdError)
      return NextResponse.json({ error: householdError.message }, { status: 500 })
    }

    // Create household_member entry for owner
    await adminSupa
      .from('household_members')
      .insert({
        household_id: household.id,
        user_id: session.user.id
      })

    // Seed default chores
    let choresCreated = 0
    try {
      const choreResult = await seedDefaultChores(adminSupa, household.id, session.user.id)
      choresCreated = choreResult.chores?.length || 0
    } catch (err) {
      console.error('Error seeding chores:', err)
      // Continue even if chore seeding fails
    }

    // Seed default rewards
    let rewardsCreated = 0
    try {
      const rewardResult = await seedDefaultRewards(adminSupa, household.id)
      rewardsCreated = rewardResult.rewards?.length || 0
    } catch (err) {
      console.error('Error seeding rewards:', err)
      // Continue even if reward seeding fails
    }

    return NextResponse.json({
      success: true,
      household,
      choresCreated,
      rewardsCreated
    }, { status: 201 })
  } catch (error) {
    console.error('Unexpected error in create-household:', error)
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: error.message 
    }, { status: 500 })
  }
}