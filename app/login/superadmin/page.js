'use client'
import { useState } from 'react'
import { getBrowserClient } from '../../../lib/supabaseClient'

export default function SuperAdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supa = getBrowserClient()
    const { error: authError } = await supa.auth.signInWithPassword({ email, password })
    
    if (authError) {
      setError(authError.message)
      setLoading(false)
      return
    }

    // Verify they're actually a super admin
    const res = await fetch('/api/admin/verify-superadmin')
    const data = await res.json()

    if (!data.isSuperAdmin) {
      setError('Access denied: You are not a super admin')
      await supa.auth.signOut()
      setLoading(false)
      return
    }

    window.location.href = '/admin'
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="card border-2 border-red-200">
        <div className="card-body">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🔐</div>
            <h1 className="text-2xl font-bold text-red-700">Super Admin Access</h1>
            <p className="text-sm text-slate-600 mt-1">Restricted area - authorized personnel only</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input"
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label className="label">Admin Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="input"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn bg-red-600 hover:bg-red-700 text-white w-full"
            >
              {loading ? 'Verifying...' : 'Access Admin Panel'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/" className="text-sm text-slate-600 hover:text-slate-900">
              ← Back to home
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}