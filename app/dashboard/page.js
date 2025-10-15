// app/dashboard/page.js
import { getServerClient } from '../../lib/supabaseServer'

export const metadata = {
  title: 'Dashboard • My Easy Chores',
}

function Points({ value = 0 }) {
  return (
    <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs text-slate-600">
      {value} pts
    </span>
  )
}

export default async function Dashboard() {
  const supa = await getServerClient()

  const [kidsRes, choresRes] = await Promise.all([
    supa.from('children').select('id,name,points').order('name', { ascending: true }),
    supa
      .from('chores')
      .select('id,title,value_points,active')
      .eq('active', true)
      .order('title', { ascending: true }),
  ])

  // Null-safe arrays + single error message
  const children = kidsRes?.data ?? []
  const chores   = choresRes?.data ?? []
  const errMsg   = kidsRes?.error?.message || choresRes?.error?.message || null

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Parent Dashboard</h1>
        <p className="text-sm text-slate-600 mt-1">Manage children, chore templates, and approvals.</p>
      </div>

      {errMsg && (
        <div className="card border-red-200">
          <div className="card-body">
            <h2 className="card-title text-red-700">Can’t load data</h2>
            <p className="mt-2 text-sm text-red-700/80">{errMsg}</p>
            <p className="mt-2 text-xs text-slate-500">Try refreshing, or sign in again from the header.</p>
          </div>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        {/* Children */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Children</h2>
              <a href="/children/new" className="btn btn-outline">Add child</a>
            </div>

            <div className="mt-4 grid gap-3">
              {(children?.length ?? 0) === 0 && (
                <p className="text-sm text-slate-500">No children yet.</p>
              )}
              {children?.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between border rounded-xl px-4 py-3 hover:shadow-sm transition-shadow"
                >
                  <div>
                    <div className="font-medium">{c.name}</div>
                    <div className="mt-1">
                      <Points value={c.points ?? 0} />
                    </div>
                  </div>
                  <a href={`/children/${c.id}`} className="btn btn-ghost">Open</a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Active Chores */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Active Chores</h2>
              <a href="/dashboard/chores" className="btn btn-outline">Manage</a>
            </div>

            <div className="mt-4 grid gap-3">
              {(chores?.length ?? 0) === 0 && (
                <p className="text-sm text-slate-500">No chores yet.</p>
              )}
              {chores?.slice(0, 8).map((ch) => (
                <div
                  key={ch.id}
                  className="flex items-center justify-between border rounded-xl px-4 py-3 hover:shadow-sm transition-shadow"
                >
                  <div>
                    <div className="font-medium">{ch.title}</div>
                    <div className="mt-1">
                      <Points value={ch.value_points ?? 0} />
                    </div>
                  </div>
                  <form action={`/api/assign?chore=${encodeURIComponent(ch.id)}`} method="post">
                    <button className="btn btn-ghost" type="submit">Assign</button>
                  </form>
                </div>
              ))}
            </div>

            {(chores?.length ?? 0) > 8 && (
              <div className="mt-3 text-right">
                <a href="/dashboard/chores" className="text-sm text-slate-600 hover:underline">View all →</a>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <a href="/settings" className="card hover:shadow-md transition-shadow">
          <div className="card-body">
            <div className="card-title">Settings</div>
            <p className="mt-2 text-sm text-slate-600">Household name, billing, PIN resets.</p>
          </div>
        </a>
        <a href="/admin" className="card hover:shadow-md transition-shadow">
          <div className="card-body">
            <div className="card-title">Admin</div>
            <p className="mt-2 text-sm text-slate-600">Super admin tools for users and subscriptions.</p>
          </div>
        </a>
        <a href="/kiosk" className="card hover:shadow-md transition-shadow">
          <div className="card-body">
            <div className="card-title">Child Kiosk</div>
            <p className="mt-2 text-sm text-slate-600">Kid-friendly checklist for today’s chores.</p>
          </div>
        </a>
      </section>

      <pre className="text-xs text-slate-500">
        children: {(children?.length ?? 0)} • chores: {(chores?.length ?? 0)}
      </pre>
    </div>
  )
}
