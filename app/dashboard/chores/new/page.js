'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewChorePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    cadence: 'daily',
    difficulty: 2,
    value_points: 10,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'difficulty' || name === 'value_points' ? parseInt(value) : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/chores/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create chore')
      }

      router.push('/dashboard/chores')
      router.refresh()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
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
            <div className="text-5xl mb-3">✨</div>
            <h1 className="text-2xl font-bold">Create a Chore</h1>
            <p className="text-sm text-slate-600 mt-1">
              Build a reusable chore template for your household
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="label">Chore Name *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g., Make your bed"
                className="input"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="label">Description (optional)</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Any special instructions or details..."
                className="input min-h-[80px] resize-y"
                rows={3}
              />
            </div>

            {/* Cadence */}
            <div>
              <label className="label">How often?</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'daily', label: 'Daily', emoji: '☀️' },
                  { value: 'weekly', label: 'Weekly', emoji: '📅' },
                  { value: 'monthly', label: 'Monthly', emoji: '🗓️' }
                ].map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, cadence: option.value }))}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.cadence === option.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{option.emoji}</div>
                    <div className="text-sm font-medium">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="label">Difficulty Level</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 1, label: 'Easy', emoji: '😊', color: 'green' },
                  { value: 2, label: 'Medium', emoji: '💪', color: 'yellow' },
                  { value: 3, label: 'Hard', emoji: '🔥', color: 'orange' }
                ].map(option => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, difficulty: option.value }))}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      formData.difficulty === option.value
                        ? `border-${option.color}-500 bg-${option.color}-50`
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{option.emoji}</div>
                    <div className="text-sm font-medium">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Points Value */}
            <div>
              <label className="label">Points Value</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  name="value_points"
                  min="5"
                  max="100"
                  step="5"
                  value={formData.value_points}
                  onChange={handleChange}
                  className="flex-1"
                />
                <div className="text-2xl font-bold text-blue-600 min-w-[80px] text-right">
                  ⭐ {formData.value_points}
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Higher points = more valuable task
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => router.back()}
                className="btn btn-ghost flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !formData.title}
                className="btn btn-primary flex-1"
              >
                {loading ? 'Creating...' : '✨ Create Chore'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}