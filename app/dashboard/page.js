// app/dashboard/page.js
import { getServerClient } from '../../lib/supabaseServer'
import Link from 'next/link'

export const metadata = {
  title: 'Dashboard • My Easy Chores',
}

export const dynamic = 'force-dynamic'

function StatCard({ icon, label, value, color = 'blue', href }) {
  const Content = () => (
    <>
      <div className={`text-4xl mb-2`}>{icon}</div>
      <div className={`text-3xl font-bold text-${color}-600`}>{value}</div>
      <div className="text-sm text-slate-600 mt-1">{label}</div>
    </>
  )

  if (href) {
    return (
      <Link href={href} className="card hover:shadow-xl transition-all group">
        <div className="card-body text-center">
          <Content />
        </div>
      </Link>
    )
  }

  return (
    <div className="card">
      <div className="card-body text-center">
        <Content />
      </div>
    </div>
  )
}

export default async function Dashboard() {
  const supa = await getServerClient()

  // ✅ Authoritative user (do not rely on session.user)
  const { data: { user } } = await supa.auth.getUser()

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card border-red-200">
          <div className="card-body text-center">
            <div className="text-5xl mb-4">🔐</div>
            <h2 className="text-2xl font-bold mb-2">Please Sign In</h2>
            <p className="text-slate-600 mb-6">You need to be logged in to view your dashboard.</p>
            <Link href="/login" className="btn btn-primary">
              Sign In →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const { data: household, error: householdError } = await supa
    .from('households')
    .select('id, name')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (householdError) {
    console.error('Error fetching household:', householdError)
  }

  if (!household) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card border-yellow-200">
          <div className="card-body text-center">
            <div className="text-5xl mb-4">🏠</div>
            <h2 className="text-2xl font-bold mb-2">Welcome to My Easy Chores!</h2>
            <p className="text-slate-600 mb-6">Let's set up your household first.</p>
            <Link href="/onboarding" className="btn btn-primary">
              Get Started →
            </Link>
            <div className="mt-4">
              <Link href="/debug" className="text-xs text-slate-500 underline">
                Debug Info
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const [kidsRes, choresRes, assignmentsRes] = await Promise.all([
    supa.from('children')
      .select('id, name, avatar_url, points')
      .eq('household_id', household.id)
      .order('name'),
    supa.from('chores')
      .select('id, title, value_points')
      .eq('household_id', household.id)
      .eq('active', true)
      .order('title'),
    supa.from('assignments')
      .select('id, status, chore:chores(title), child:children(name)')
      .eq('household_id', household.id)
      .order('created_at', { ascending: false })
      .limit(10)
  ])

  const children = kidsRes?.data ?? []
  const chores = choresRes?.data ?? []
  const assignments = assignmentsRes?.data ?? []
  const errMsg = kidsRes?.error?.message || choresRes?.error?.message || assignmentsRes?.error?.message

  const pendingApprovals = assignments.filter(a => a.status === 'completed')
  const totalPoints = children.reduce((sum, child) => sum + (child.points || 0), 0)

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            {household.name || 'My Family'} Dashboard
          </h1>
          <p className="text-slate-600 mt-2">Manage your family's chores and rewards</p>
        </div>
        <div className="flex gap-2">
          <Link href="/children/new" className="btn btn-primary">
            + Add Child
          </Link>
          <Link href="/dashboard/chores/new" className="btn btn-outline">
            + New Chore
          </Link>
        </div>
      </div>

      {errMsg && (
        <div className="card border-red-200 bg-red-50">
          <div className="card-body">
            <p className="text-sm text-red-700">{errMsg}</p>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon="👶" label="Children" value={children.length} color="blue" href="/dashboard#children" />
        <StatCard icon="✨" label="Active Chores" value={chores.length} color="purple" href="/dashboard/chores" />
        <StatCard icon="⏰" label="Pending Approval" value={pendingApprovals.length} color="orange" href="/dashboard/approvals" />
        <StatCard icon="⭐" label="Total Points" value={totalPoints} color="green" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Children Section */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between mb-4">
              <h2 className="card-title">Your Kids</h2>
              <Link href="/children/new" className="btn btn-outline btn-sm">
                + Add Child
              </Link>
            </div>

            {children.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">👶</div>
                <p className="text-sm text-slate-600 mb-4">No children added yet</p>
                <Link href="/children/new" className="btn btn-primary">
                  Add Your First Child
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {children.map(child => (
                  <Link
                    key={child.id}
                    href={`/children/${child.id}`}
                    className="flex items-center gap-4 p-4 border-2 border-slate-200 rounded-xl hover:border-blue-400 hover:shadow-md transition-all group"
                  >
                    <div className="text-4xl">{child.avatar_url || '😊'}</div>
                    <div className="flex-1">
                      <div className="font-semibold group-hover:text-blue-600 transition-colors">
                        {child.name}
                      </div>
                      <div className="text-sm text-slate-600">⭐ {child.points || 0} points</div>
                    </div>
                    <div className="text-slate-400 group-hover:text-blue-600 transition-colors">→</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="card-body">
            <h2 className="card-title mb-4">Recent Activity</h2>
            
            {assignments.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">📋</div>
                <p className="text-sm text-slate-600">No assignments yet</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {assignments.map(assignment => (
                  <div
                    key={assignment.id}
                    className="flex items-center gap-3 p-3 border rounded-lg"
                  >
                    <div className={`w-2 h-2 rounded-full ${
                      assignment.status === 'completed' ? 'bg-green-500' :
                      assignment.status === 'approved' ? 'bg-blue-500' :
                      'bg-yellow-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">
                        {assignment.child?.name}: {assignment.chore?.title}
                      </div>
                      <div className="text-xs text-slate-500 capitalize">
                        {assignment.status}
                      </div>
                    </div>
                    {assignment.status === 'completed' && (
                      <span className="text-xs px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                        Needs approval
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-4 gap-4">
        <Link href="/children/new" className="card hover:shadow-xl transition-all group border-2 border-blue-200">
          <div className="card-body text-center">
            <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">👶</div>
            <h3 className="font-semibold mb-1">Add Child</h3>
            <p className="text-sm text-slate-600">Add a new child to your household</p>
          </div>
        </Link>

        <Link href="/dashboard/chores" className="card hover:shadow-xl transition-all group">
          <div className="card-body text-center">
            <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">✨</div>
            <h3 className="font-semibold mb-1">Manage Chores</h3>
            <p className="text-sm text-slate-600">Create and edit chore templates</p>
          </div>
        </Link>

        <Link href="/dashboard/assign" className="card hover:shadow-xl transition-all group">
          <div className="card-body text-center">
            <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">📋</div>
            <h3 className="font-semibold mb-1">Assign Chores</h3>
            <p className="text-sm text-slate-600">Give tasks to your children</p>
          </div>
        </Link>

        <Link href="/kiosk" className="card hover:shadow-xl transition-all group bg-gradient-to-br from-purple-50 to-pink-50">
          <div className="card-body text-center">
            <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">🎮</div>
            <h3 className="font-semibold mb-1">Kid Kiosk</h3>
            <p className="text-sm text-slate-600">Child-friendly chore view</p>
          </div>
        </Link>
      </div>

      {/* Pending Approvals Alert */}
      {pendingApprovals.length > 0 && (
        <div className="card border-orange-200 bg-orange-50">
          <div className="card-body">
            <div className="flex items-center gap-4">
              <div className="text-4xl">⏰</div>
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900">
                  {pendingApprovals.length} chore{pendingApprovals.length !== 1 ? 's' : ''} waiting for approval
                </h3>
                <p className="text-sm text-orange-700 mt-1">
                  Review and approve completed chores to award points
                </p>
              </div>
              <Link href="/dashboard/approvals" className="btn btn-primary">
                Review Now
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
