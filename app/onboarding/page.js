'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function OnboardingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [householdName, setHouseholdName] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/onboarding/create-household', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ householdName })
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create household')
      }

      // Force a hard navigation to clear any cached data
      window.location.href = '/dashboard'
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="card">
        <div className="card-body">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🏠</div>
            <h1 className="text-3xl font-bold mb-2">Welcome to My Easy Chores!</h1>
            <p className="text-slate-600">Let's set up your household</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="label">What should we call your household?</label>
              <input
                type="text"
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                placeholder="e.g., The Smith Family"
                className="input text-lg"
                autoFocus
                required
              />
              <p className="text-xs text-slate-500 mt-2">
                This will be the name of your family's chore tracking space
              </p>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <h3 className="font-semibold text-blue-900 mb-2">✨ What you'll get:</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  18 pre-loaded chore templates
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  10 reward ideas to get started
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Kid-friendly kiosk interface
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  Points & achievement system
                </li>
              </ul>
            </div>

            <button
              type="submit"
              disabled={loading || !householdName.trim()}
              className="btn btn-primary w-full text-lg"
            >
              {loading ? '⏳ Creating your household...' : '🚀 Create Household'}
            </button>
          </form>

          <p className="text-xs text-center text-slate-500 mt-6">
            You can customize everything later in your dashboard
          </p>
        </div>
      </div>
    </div>
  )
}