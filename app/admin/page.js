
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminHome() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Super Admin</h1>
      <p className="text-sm text-gray-600">Global controls for households, users, and subscriptions.</p>
      <div className="grid gap-3 md:grid-cols-3">
        <a className="border rounded p-4 bg-white" href="/admin/subscriptions">Subscriptions</a>
        <a className="border rounded p-4 bg-white" href="/admin/users">Users & Credentials</a>
        <a className="border rounded p-4 bg-white" href="/admin/households">Households</a>
      </div>
    </div>
  )
}
