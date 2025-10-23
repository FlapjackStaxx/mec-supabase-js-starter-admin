// Default chore templates for new households
export const DEFAULT_CHORES = [
  // Easy chores (1)
  { title: 'Make your bed', description: 'Straighten sheets and fluff pillows', difficulty: 1, value_points: 10, cadence: 'daily' },
  { title: 'Put toys away', description: 'Clean up your play area', difficulty: 1, value_points: 10, cadence: 'daily' },
  { title: 'Feed the pet', description: 'Give food and fresh water', difficulty: 1, value_points: 15, cadence: 'daily' },
  { title: 'Brush teeth', description: 'Morning and evening', difficulty: 1, value_points: 5, cadence: 'daily' },
  { title: 'Put dirty clothes in hamper', description: 'Keep room tidy', difficulty: 1, value_points: 5, cadence: 'daily' },
  
  // Medium chores (2)
  { title: 'Clean your room', description: 'Vacuum, dust, and organize', difficulty: 2, value_points: 25, cadence: 'weekly' },
  { title: 'Wash dishes', description: 'Load or hand wash dishes', difficulty: 2, value_points: 20, cadence: 'daily' },
  { title: 'Take out trash', description: 'Empty all trash bins', difficulty: 2, value_points: 15, cadence: 'weekly' },
  { title: 'Set the table', description: 'Plates, utensils, and napkins', difficulty: 2, value_points: 10, cadence: 'daily' },
  { title: 'Water plants', description: 'Check and water indoor plants', difficulty: 2, value_points: 15, cadence: 'weekly' },
  { title: 'Fold laundry', description: 'Fold and put away clean clothes', difficulty: 2, value_points: 20, cadence: 'weekly' },
  { title: 'Sweep floor', description: 'Sweep kitchen or dining area', difficulty: 2, value_points: 15, cadence: 'weekly' },
  
  // Hard chores (3)
  { title: 'Vacuum the house', description: 'Vacuum all carpeted areas', difficulty: 3, value_points: 30, cadence: 'weekly' },
  { title: 'Clean bathroom', description: 'Sink, toilet, and mirror', difficulty: 3, value_points: 35, cadence: 'weekly' },
  { title: 'Mow the lawn', description: 'Cut grass and edge walkways', difficulty: 3, value_points: 50, cadence: 'weekly' },
  { title: 'Wash the car', description: 'Inside and outside cleaning', difficulty: 3, value_points: 40, cadence: 'monthly' },
  { title: 'Organize garage', description: 'Sort and tidy garage space', difficulty: 3, value_points: 50, cadence: 'monthly' },
  { title: 'Deep clean kitchen', description: 'Wipe counters, appliances, cabinets', difficulty: 3, value_points: 35, cadence: 'weekly' },
]

// Function to seed default chores for a household
export async function seedDefaultChores(supabaseClient, householdId, userId) {
  const chores = DEFAULT_CHORES.map(chore => ({
    ...chore,
    household_id: householdId,
    created_by: userId,
    active: true
  }))

  const { data, error } = await supabaseClient
    .from('chores')
    .insert(chores)
    .select()

  if (error) {
    console.error('Error seeding default chores:', error)
    return { success: false, error }
  }

  return { success: true, chores: data }
}

// Default reward ideas
export const DEFAULT_REWARDS = [
  { name: '30 min extra screen time', cost_points: 50 },
  { name: '1 hour later bedtime', cost_points: 75 },
  { name: 'Pick tonight\'s dinner', cost_points: 100 },
  { name: 'Skip one chore', cost_points: 150 },
  { name: 'Movie night pick', cost_points: 100 },
  { name: 'Ice cream treat', cost_points: 75 },
  { name: 'Friend sleepover', cost_points: 200 },
  { name: 'New toy (small)', cost_points: 300 },
  { name: 'Trip to the park', cost_points: 125 },
  { name: 'Family game night', cost_points: 100 },
]

export async function seedDefaultRewards(supabaseClient, householdId) {
  const rewards = DEFAULT_REWARDS.map(reward => ({
    ...reward,
    household_id: householdId,
    active: true,
    stock: null // unlimited
  }))

  const { data, error } = await supabaseClient
    .from('rewards')
    .insert(rewards)
    .select()

  if (error) {
    console.error('Error seeding default rewards:', error)
    return { success: false, error }
  }

  return { success: true, rewards: data }
}