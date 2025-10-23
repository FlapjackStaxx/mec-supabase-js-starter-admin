import { getServerClient } from '../../lib/supabaseServer'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

// Only allow this page when explicitly enabled in dev
const DEBUG_ENABLED =
  process.env.NODE_ENV !== 'production' &&
  process.env.DEBUG_TOOLS === 'true'

export default async function DebugPage() {
  if (!DEBUG_ENABLED) notFound()

  const supa = await getServerClient()

  // ✅ Verified user (do not rely on session.user)
  const { data: { user }, error: userError } = await supa.auth.getUser()

  // Get all households (for overview)
  const { data: households, error: householdsError } = await supa
    .from('households')
    .select('*')

  // Try to get user's household (owner_id = user.id)
  let userHousehold = null
  let userHouseholdError = null
  if (user?.id) {
    const result = await supa
      .from('households')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle()
    userHousehold = result.data
    userHouseholdError = result.error
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Debug Information</h1>

      {/* User Info */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-bold mb-2">User (verified via getUser):</h2>
          {userError ? (
            <pre className="text-xs bg-red-50 p-3 rounded overflow-auto">
              {JSON.stringify(userError, null, 2)}
            </pre>
          ) : user ? (
            <div className="space-y-2">
              <div><strong>User ID:</strong> {user.id}</div>
              <div><strong>Email:</strong> {user.email}</div>
              <div><strong>Authenticated:</strong> ✅ Yes</div>
            </div>
          ) : (
            <div className="text-red-600">❌ No authenticated user</div>
          )}
        </div>
      </div>

      {/* User's Household */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-bold mb-2">Your Household (owner_id = {user?.id ?? '—'}):</h2>
          {userHouseholdError ? (
            <pre className="text-xs bg-red-50 p-3 rounded overflow-auto">
              {JSON.stringify(userHouseholdError, null, 2)}
            </pre>
          ) : userHousehold ? (
            <pre className="text-xs bg-green-50 p-3 rounded overflow-auto">
              {JSON.stringify(userHousehold, null, 2)}
            </pre>
          ) : (
            <div className="text-orange-600">⚠️ No household found for this user</div>
          )}
        </div>
      </div>

      {/* All Households */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-bold mb-2">All Households in Database:</h2>
          {householdsError ? (
            <pre className="text-xs bg-red-50 p-3 rounded overflow-auto">
              {JSON.stringify(householdsError, null, 2)}
            </pre>
          ) : households && households.length > 0 ? (
            <pre className="text-xs bg-slate-50 p-3 rounded overflow-auto">
              {JSON.stringify(households, null, 2)}
            </pre>
          ) : (
            <div className="text-orange-600">⚠️ No households in database</div>
          )}
        </div>
      </div>

      <div className="flex gap-3">
        <a href="/dashboard" className="btn btn-outline">Try Dashboard Again</a>
        <a href="/onboarding" className="btn btn-primary">Create Household</a>
      </div>
    </div>
  )
}
