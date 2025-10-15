
import { getAdminClient } from '../../../lib/supabaseClient'
import { requireSuperAdmin } from '../../../lib/adminGuard'

export const dynamic = 'force-dynamic'

export default async function HouseholdsAdmin() {
  await requireSuperAdmin()
  const supa = getAdminClient()
  const { data: households } = await supa.from('households').select('id, name, owner_id, created_at').limit(200)

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Households</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">ID</th>
            <th>Name</th>
            <th>Owner</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {(households || []).map(h => (
            <tr key={h.id} className="border-b">
              <td className="py-2">{h.id}</td>
              <td>{h.name}</td>
              <td>{h.owner_id}</td>
              <td>{new Date(h.created_at).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
