
import { getAdminClient } from '../../../lib/supabaseClient'
import { requireSuperAdmin } from '../../../lib/adminGuard'

export const dynamic = 'force-dynamic'

export default async function SubscriptionsAdmin() {
  await requireSuperAdmin()
  const supa = getAdminClient()
  const { data: subs } = await supa.from('subscriptions').select('id, household_id, stripe_subscription_id, status, current_period_end, cancel_at_period_end').order('created_at', { ascending: false })

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Subscriptions</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">ID</th>
            <th>Household</th>
            <th>Stripe</th>
            <th>Status</th>
            <th>Period End</th>
            <th>Cancel?</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(subs || []).map(s => (
            <tr key={s.id} className="border-b">
              <td className="py-2">{s.id}</td>
              <td>{s.household_id}</td>
              <td className="truncate">{s.stripe_subscription_id}</td>
              <td>{s.status}</td>
              <td>{s.current_period_end ? new Date(s.current_period_end).toLocaleString() : '-'}</td>
              <td>{s.cancel_at_period_end ? 'Yes' : 'No'}</td>
              <td>
                <form action={`/api/admin/subscriptions/${s.id}/cancel`} method="post">
                  <button className="text-red-600 underline">Cancel at period end</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
