import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function GET(req) {
  try {
    // Verify cron secret (add this to your .env.local)
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supa = getAdminClient()
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

    // Get all daily chores
    const { data: dailyChores } = await supa
      .from('chores')
      .select('id, frequency, household_id')
      .eq('cadence', 'daily')
      .eq('active', true)

    if (!dailyChores || dailyChores.length === 0) {
      return NextResponse.json({ message: 'No daily chores to reset' })
    }

    // For each daily chore, get all children in that household
    const newAssignments = []

    for (const chore of dailyChores) {
      const { data: children } = await supa
        .from('children')
        .select('id')
        .eq('household_id', chore.household_id)

      if (!children) continue

      const frequency = chore.frequency || 1

      for (const child of children) {
        // Check if they had this chore yesterday that was approved
        const { data: yesterdayAssignments } = await supa
          .from('assignments')
          .select('id, status')
          .eq('chore_id', chore.id)
          .eq('child_id', child.id)
          .eq('due_date', yesterday)

        // Only create new assignments if yesterday's were approved or it's a new assignment
        const shouldCreate = !yesterdayAssignments || 
                            yesterdayAssignments.length === 0 || 
                            yesterdayAssignments.every(a => a.status === 'approved')

        if (shouldCreate) {
          // Create assignments based on frequency
          for (let i = 0; i < frequency; i++) {
            newAssignments.push({
              household_id: chore.household_id,
              chore_id: chore.id,
              child_id: child.id,
              due_date: today,
              status: 'assigned',
              notes: frequency > 1 ? `${i + 1} of ${frequency}` : null
            })
          }
        }
      }
    }

    // Bulk insert new assignments
    if (newAssignments.length > 0) {
      await supa.from('assignments').insert(newAssignments)
    }

    return NextResponse.json({ 
      message: 'Daily chores reset successfully',
      assignmentsCreated: newAssignments.length
    })
  } catch (error) {
    console.error('Error resetting daily chores:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Also allow POST for manual testing
export async function POST(req) {
  return GET(req)
}