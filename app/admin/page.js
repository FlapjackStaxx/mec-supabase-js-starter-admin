import Link from 'next/link'
import { requireSuperAdmin } from '../../lib/adminGuard'

export const dynamic = 'force-dynamic'

export default async function AdminHome() {
  // This will throw if not super admin
  await requireSuperAdmin()
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-red-700">🔐 Super Admin Panel</h1>
        <p className="text-sm text-slate-600 mt-2">Global controls for all households, users, and subscriptions.</p>
      </div>
      
      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/admin/subscriptions" className="card hover:shadow-xl transition-all border-2 border-red-100">
          <div className="card-body text-center">
            <div className="text-5xl mb-3">💳</div>
            <h2 className="font-bold text-lg">Subscriptions</h2>
            <p className="text-sm text-slate-600 mt-2">Manage all subscriber payments</p>
          </div>
        </Link>
        
        <Link href="/admin/users" className="card hover:shadow-xl transition-all border-2 border-red-100">
          <div className="card-body text-center">
            <div className="text-5xl mb-3">👥</div>
            <h2 className="font-bold text-lg">Users & Credentials</h2>
            <p className="text-sm text-slate-600 mt-2">Manage user accounts</p>
          </div>
        </Link>
        
        <Link href="/admin/households" className="card hover:shadow-xl transition-all border-2 border-red-100">
          <div className="card-body text-center">
            <div className="text-5xl mb-3">🏠</div>
            <h2 className="font-bold text-lg">Households</h2>
            <p className="text-sm text-slate-600 mt-2">View all family accounts</p>
          </div>
        </Link>
      </div>

      <div className="card bg-yellow-50 border-yellow-200">
        <div className="card-body">
          <h3 className="font-semibold text-yellow-900 mb-2">⚠️ Admin Access</h3>
          <p className="text-sm text-yellow-800">
            You are viewing the super admin panel. To access your personal family dashboard, 
            go to <Link href="/dashboard" className="underline font-medium">your dashboard</Link>.
          </p>
        </div>
      </div>
    </div>
  )
}