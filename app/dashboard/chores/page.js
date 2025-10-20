import { getServerClient } from '../../../lib/supabaseServer'
import Link from 'next/link'

export const metadata = {
  title: 'Manage Chores • My Easy Chores',
}

export const dynamic = 'force-dynamic'

const DIFFICULTY_LABELS = {
  1: { label: 'Easy', color: 'bg-green-100 text-green-700', emoji: '😊' },
  2: { label: 'Medium', color: 'bg-yellow-100 text-yellow-700', emoji: '💪' },
  3: { label: 'Hard', color: 'bg-orange-100 text-orange-700', emoji: '🔥' },
}

const CADENCE_LABELS = {
  daily: { label: 'Daily', color: 'bg-blue-100 text-blue-700' },
  weekly: { label: 'Weekly', color: 'bg-purple-100 text-purple-700' },
  monthly: { label: 'Monthly', color: 'bg-pink-100 text-pink-700' },
}

export default async function ChoresPage() {
  const supa = await getServerClient()
  
  const { data: chores, error } = await supa
    .from('chores')
    .select('*')
    .order('active', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card border-red-200">
          <div className="card-body">
            <h2 className="card-title text-red-700">Failed to load chores</h2>
            <p className="text-sm text-red-600">{error.message}</p>
          </div>
        </div>
      </div>
    )
  }

  const activeChores = chores?.filter(c => c.active) || []
  const archivedChores = chores?.filter(c => !c.active) || []

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Chore Templates</h1>
          <p className="text-sm text-slate-600 mt-1">
            Create reusable chore templates to assign to your children
          </p>
        </div>
        <Link href="/dashboard/chores/new" className="btn btn-primary">
          ✨ Create Chore
        </Link>
      </div>

      {/* Empty State */}
      {activeChores.length === 0 && archivedChores.length === 0 && (
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-6xl mb-4">🧹</div>
            <h2 className="text-xl font-semibold mb-2">No chores yet!</h2>
            <p className="text-slate-600 mb-6">
              Start by creating your first chore template
            </p>
            <Link href="/dashboard/chores/new" className="btn btn-primary">
              Create Your First Chore
            </Link>
          </div>
        </div>
      )}

      {/* Active Chores */}
      {activeChores.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            Active Chores ({activeChores.length})
          </h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            {activeChores.map(chore => {
              const difficulty = DIFFICULTY_LABELS[chore.difficulty || 2] || DIFFICULTY_LABELS[2]
              const cadence = CADENCE_LABELS[chore.cadence || 'daily'] || CADENCE_LABELS['daily']
              
              return (
                <Link 
                  key={chore.id} 
                  href={`/dashboard/chores/${chore.id}`}
                  className="card hover:shadow-lg transition-all group"
                >
                  <div className="card-body">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">
                          {chore.title}
                        </h3>
                        {chore.description && (
                          <p className="text-sm text-slate-600 mt-1 line-clamp-2">
                            {chore.description}
                          </p>
                        )}
                      </div>
                      <div className="text-2xl ml-3">{difficulty.emoji}</div>
                    </div>

                    <div className="flex items-center gap-2 mt-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${difficulty.color}`}>
                        {difficulty.label}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${cadence.color}`}>
                        {cadence.label}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-100 text-slate-700 ml-auto font-medium">
                        ⭐ {chore.value_points} pts
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Archived Chores */}
      {archivedChores.length > 0 && (
        <details className="space-y-4">
          <summary className="text-sm font-medium text-slate-600 cursor-pointer hover:text-slate-900">
            📦 Archived Chores ({archivedChores.length})
          </summary>
          
          <div className="grid gap-3 md:grid-cols-2 mt-3">
            {archivedChores.map(chore => {
              const difficulty = DIFFICULTY_LABELS[chore.difficulty || 2]
              
              return (
                <Link 
                  key={chore.id} 
                  href={`/dashboard/chores/${chore.id}`}
                  className="card opacity-60 hover:opacity-100 transition-opacity"
                >
                  <div className="card-body">
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium">{chore.title}</h3>
                      <span className="text-xs text-slate-500">Archived</span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </details>
      )}
    </div>
  )
}