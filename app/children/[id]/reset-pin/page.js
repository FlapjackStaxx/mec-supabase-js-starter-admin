'use client'
import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'

export default function ResetPinPage() {
  const params = useParams()
  const router = useRouter()
  const [child, setChild] = useState(null)
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    // Fetch child details
    fetch(`/api/children/${params.id}`)
      .then(r => r.json())
      .then(data => {
        setChild(data.child)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  async function handleSubmit(e) {
    e.preventDefault()
    
    if (newPin.length !== 4) {
      setError('PIN must be exactly 4 digits')
      return
    }
    
    if (newPin !== confirmPin) {
      setError('PINs do not match')
      return
    }

    setSaving(true)
    setError('')

    try {
      const res = await fetch('/api/children/reset-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          child_id: params.id,
          new_pin: newPin
        })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset PIN')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push(`/children/${params.id}`)
      }, 2000)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-5xl mb-4 animate-bounce">⏳</div>
            <p className="text-slate-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!child) {
    return (
      <div className="max-w-md mx-auto">
        <div className="card border-red-200">
          <div className="card-body text-center">
            <div className="text-5xl mb-4">❌</div>
            <h2 className="text-xl font-bold mb-2">Child not found</h2>
            <button onClick={() => router.back()} className="btn btn-outline">
              Go Back
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="mb-6">
        <button 
          onClick={() => router.back()}
          className="text-sm text-slate-600 hover:text-slate-900 flex items-center gap-1"
        >
          ← Back
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <div className="text-center mb-6">
            <div className="text-6xl mb-3">{child.avatar_url || '😊'}</div>
            <h1 className="text-2xl font-bold">Reset PIN for {child.name}</h1>
            <p className="text-sm text-slate-600 mt-1">Create a new 4-digit PIN</p>
          </div>

          {success ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">✅</div>
              <h2 className="text-xl font-bold mb-2">PIN Reset Successfully!</h2>
              <p className="text-sm text-slate-600">Redirecting...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="label">New 4-Digit PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength="4"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="••••"
                  className="input text-center text-2xl tracking-widest"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="label">Confirm PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength="4"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="••••"
                  className="input text-center text-2xl tracking-widest"
                  required
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn btn-ghost flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || newPin.length !== 4 || confirmPin.length !== 4}
                  className="btn btn-primary flex-1"
                >
                  {saving ? 'Saving...' : '🔐 Reset PIN'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}