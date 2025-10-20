import { getServerClient } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export default async function DebugPage() {
  const supa = await getServerClient()
  
  // Get session
  const { data: { session }, error: sessionError } = await supa.auth.getSession()
  
  // Get households
  const { data: households, error: householdsError } = await supa
    .from('households')
    .select('*')
  
  // Try to get user's household
  let userHousehold = null
  let userHouseholdError = null
  if (session?.user?.id) {
    const result = await supa
      .from('households')
      .select('*')
      .eq('owner_id', session.user.id)
      .maybeSingle()
    userHousehold = result.data
    userHouseholdError = result.error
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Debug Information</h1>
      
      {/* Session Info */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-bold mb-2">Session Info:</h2>
          {sessionError ? (
            <pre className="text-xs bg-red-50 p-3 rounded overflow-auto">
              {JSON.stringify(sessionError, null, 2)}
            </pre>
          ) : session ? (
            <div className="space-y-2">
              <div><strong>User ID:</strong> {session.user.id}</div>
              <div><strong>Email:</strong> {session.user.email}</div>
              <div><strong>Logged in:</strong> ✅ Yes</div>
            </div>
          ) : (
            <div className="text-red-600">❌ No session found</div>
          )}
        </div>
      </div>

      {/* User's Household */}
      <div className="card">
        <div className="card-body">
          <h2 className="font-bold mb-2">Your Household (owner_id = {session?.user?.id}):</h2>
          {userHouseholdError ? (
            <pre className="text-xs bg-red-50 p-3 rounded overflow-auto">
              {JSON.stringify(userHouseholdError, null, 2)}
            </pre>
          ) : userHousehold ? (
            <pre className="text-xs bg-green-50 p-3 rounded overflow-auto">
              {JSON.stringify(userHousehold, null, 2)}
            </pre>
          ) : (
            <div className="text-orange-600">⚠️ No household found for your user ID</div>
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
            <div className="text-orange-600">⚠️ No households in database at all</div>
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