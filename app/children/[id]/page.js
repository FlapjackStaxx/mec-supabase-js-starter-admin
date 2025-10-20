import { getServerClient } from '../../../lib/supabaseServer'
import Link from 'next/link'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

const THEME_GRADIENTS = {
  blue: 'from-blue-400 to-cyan-300',
  purple: 'from-purple-400 to-pink-300',
  green: 'from-green-400 to-emerald-300',
  orange: 'from-orange-400 to-yellow-300',
}

export default async function ChildProfilePage({ params }) {
  const { id } = await params  // ← Added await for Next.js 15
  const supa = await getServerClient()

  // Get child details
  const { data: child, error } = await supa
    .from('children')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !child) {
    notFound()
  }

  // Get child's assignments (last 20)
  const { data: assignments } = await supa
    .from('assignments')
    .select(`
      id,
      status,
      due_date,
      completed_at,
      approved_at,
      chore:chores(title, value_points)
    `)
    .eq('child_id', id)
    .order('created_at', { ascending: false })
    .limit(20)

  // Get child's achievements
  const { data: achievements } = await supa
    .from('child_achievements')
    .select(`
      id,
      awarded_at,
      achievement:achievements(name, description)
    `)
    .eq('child_id', id)
    .order('awarded_at', { ascending: false })

  // Calculate stats
  const completedCount = assignments?.filter(a => a.status === 'approved').length || 0
  const pendingCount = assignments?.filter(a => a.status === 'completed').length || 0
  const assignedCount = assignments?.filter(a => a.status === 'assigned').length || 0

  const gradient = THEME_GRADIENTS[child.theme || 'blue']

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back Button */}
      <Link href="/dashboard" className="text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1">
        ← Back to Dashboard
      </Link>

      {/* Profile Header */}
      <div className={`card bg-gradient-to-br ${gradient} text-white`}>
        <div className="card-body">
          <div className="flex items-center gap-6">
            <div className="text-8xl">{child.avatar_url || '😊'}</div>
            <div className="flex-1">
              <h1 className="text-4xl font-black mb-2">{child.name}</h1>
              <div className="flex items-center gap-4 text-white/90">
                <div className="text-2xl font-bold">⭐ {child.points || 0} points</div>
                <div className="text-sm">
                  {completedCount} chores completed
                </div>
              </div>
            </div>
            <div className="text-right">
              <Link href={`/children/${id}/edit`} className="btn bg-white/20 hover:bg-white/30 backdrop-blur border-0 text-white">
                Edit Profile
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body text-center">
            <div className="text-3xl mb-2">✅</div>
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            <div className="text-sm text-slate-600">Completed</div>
          </div>
        </div>
        <div className="card">
          <div className="card-body text-center">
            <div className="text-3xl mb-2">⏳</div>
            <div className="text-2xl font-bold text-orange-600">{pendingCount}</div>
            <div className="text-sm text-slate-600">Pending Approval</div>
          </div>
        </div>
        <div className="card">
          <div className="card-body text-center">
            <div className="text-3xl mb-2">📋</div>
            <div className="text-2xl font-bold text-blue-600">{assignedCount}</div>
            <div className="text-sm text-slate-600">To Do</div>
          </div>
        </div>
        <div className="card">
          <div className="card-body text-center">
            <div className="text-3xl mb-2">🏆</div>
            <div className="text-2xl font-bold text-purple-600">{achievements?.length || 0}</div>
            <div className="text-sm text-slate-600">Achievements</div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Chores */}
        <div className="card">
          <div className="card-body">
            <h2 className="card-title mb-4">Recent Chores</h2>
            
            {!assignments || assignments.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="text-5xl mb-3">📋</div>
                <p className="text-sm">No chores assigned yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {assignments.map(assignment => (
                  <div
                    key={assignment.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        assignment.status === 'approved' ? 'bg-green-500' :
                        assignment.status === 'completed' ? 'bg-orange-500' :
                        'bg-slate-300'
                      }`} />
                      <div>
                        <div className="text-sm font-medium">
                          {assignment.chore?.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {assignment.status === 'approved' && assignment.approved_at && 
                            `Approved ${new Date(assignment.approved_at).toLocaleDateString()}`
                          }
                          {assignment.status === 'completed' && assignment.completed_at && 
                            `Completed ${new Date(assignment.completed_at).toLocaleDateString()}`
                          }
                          {assignment.status === 'assigned' && assignment.due_date && 
                            `Due ${new Date(assignment.due_date).toLocaleDateString()}`
                          }
                        </div>
                      </div>
                    </div>
                    {assignment.status === 'approved' && (
                      <div className="text-sm font-bold text-green-600">
                        +{assignment.chore?.value_points}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Achievements */}
        <div className="card">
          <div className="card-body">
            <h2 className="card-title mb-4">Achievements</h2>
            
            {!achievements || achievements.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <div className="text-5xl mb-3">🏆</div>
                <p className="text-sm">No achievements yet</p>
                <p className="text-xs mt-2">Keep completing chores to unlock badges!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {achievements.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-200"
                  >
                    <div className="text-3xl">🏆</div>
                    <div className="flex-1">
                      <div className="font-semibold text-sm">
                        {item.achievement?.name}
                      </div>
                      {item.achievement?.description && (
                        <div className="text-xs text-slate-600 mt-1">
                          {item.achievement.description}
                        </div>
                      )}
                      <div className="text-xs text-slate-500 mt-1">
                        {new Date(item.awarded_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Link 
          href={`/dashboard/assign?child=${id}`}
          className="btn btn-primary"
        >
          📋 Assign Chores
        </Link>
        <Link 
          href={`/children/${id}/reset-pin`}
          className="btn btn-outline"
        >
          🔐 Reset PIN
        </Link>
        <Link 
          href="/kiosk"
          className="btn btn-outline"
        >
          🎮 Open Kiosk
        </Link>
      </div>
    </div>
  )
}