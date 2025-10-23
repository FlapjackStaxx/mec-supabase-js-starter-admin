// app/layout.js
import './globals.css'
import Link from 'next/link'
import AuthNav from '../components/AuthNav'
import { getServerClient } from '../lib/supabaseServer'
import { getAdminClient } from '../lib/supabaseClient'

export const metadata = {
  title: 'My Easy Chores',
  description: 'Chore tracking for families',
}

async function getIsSuperadmin() {
  const supa = await getServerClient()
  const { data: { user } } = await supa.auth.getUser()
  if (!user) return false

  // 1) Auth metadata roles (capitalized)
  const roles = Array.isArray(user.app_metadata?.roles) ? user.app_metadata.roles : []
  if (roles.includes('SuperAdmin')) return true

  // 2) DB fallback: app_admins
  try {
    const adminSupa = getAdminClient() // service-role; server-only
    const { data: row } = await adminSupa
      .from('app_admins')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle()
    return row?.role === 'SuperAdmin'
  } catch {
    return false
  }
}

export default async function RootLayout({ children }) {
  const isSuperadmin = await getIsSuperadmin()

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="text-lg font-extrabold tracking-tight">My Easy Chores</Link>
            <nav className="hidden sm:flex gap-4 text-sm">
              <Link href="/dashboard" className="text-slate-600 hover:text-slate-900 hover:underline">Dashboard</Link>
              <Link href="/settings" className="text-slate-600 hover:text-slate-900 hover:underline">Settings</Link>
              {isSuperadmin && (
                <Link href="/admin" className="text-slate-600 hover:text-slate-900 hover:underline">Admin</Link>
              )}
            </nav>
            <AuthNav />
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t bg-white">
          <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
            © {new Date().getFullYear()} My Easy Chores
          </div>
        </footer>
      </body>
    </html>
  )
}
