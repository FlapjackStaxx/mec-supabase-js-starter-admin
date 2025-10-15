
import { getAdminClient } from '../../../lib/supabaseClient'
import { requireSuperAdmin } from '../../../lib/adminGuard'

export const dynamic = 'force-dynamic'

export default async function UsersAdmin() {
  await requireSuperAdmin()
  const supa = getAdminClient()

  // Pull profiles and admins
  const [{ data: profiles }, { data: admins }] = await Promise.all([
    supa.from('profiles').select('id, display_name, role, created_at').limit(200),
    supa.from('app_admins').select('user_id, role')
  ])

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Users & Credentials</h1>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">User</th>
            <th>Role</th>
            <th>Admin</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {(profiles || []).map(u => {
            const admin = (admins || []).find(a => a.user_id === u.id)
            return (
              <tr key={u.id} className="border-b">
                <td className="py-2">{u.display_name || u.id}</td>
                <td>{u.role}</td>
                <td>{admin ? admin.role : '-'}</td>
                <td className="space-x-2">
                  <form action="/api/admin/users/send-reset" method="post">
                    <input type="hidden" name="user_id" value={u.id} />
                    <button className="underline">Send Password Reset</button>
                  </form>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
