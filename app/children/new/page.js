'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const AVATARS = [
  '😊', '😎', '🤓', '😺', '🦁', '🐶', '🐼', '🦊', 
  '🐯', '🦄', '🐨', '🐷', '🐸', '🐙', '🦖', '🚀',
  '⭐', '🌈', '🎨', '🎮', '⚽', '🎸', '🎭', '🏆'
]

const THEMES = [
  { value: 'blue', label: 'Ocean Blue', gradient: 'from-blue-400 to-cyan-300' },
  { value: 'purple', label: 'Purple Magic', gradient: 'from-purple-400 to-pink-300' },
  { value: 'green', label: 'Forest Green', gradient: 'from-green-400 to-emerald-300' },
  { value: 'orange', label: 'Sunny Orange', gradient: 'from-orange-400 to-yellow-300' },
]

export default function NewChildPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [step, setStep] = useState(1)
  
  const [formData, setFormData] = useState({
    name: '',
    avatar_url: '😊',
    theme: 'blue',
    pin: '',
    confirmPin: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.pin.length !== 4) {
      setError('PIN must be exactly 4 digits')
      return
    }
    
    if (formData.pin !== formData.confirmPin) {
      setError('PINs do not match')
      return
    }
    
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/children/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          avatar_url: formData.avatar_url,
          theme: formData.theme,
          pin: formData.pin
        })
      })

      const data = await res.json()
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create child')
      }

      router.push('/dashboard')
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
          {/* Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3].map(num => (
              <div
                key={num}
                className={`h-2 rounded-full transition-all ${
                  num === step ? 'w-8 bg-blue-500' : 'w-2 bg-slate-300'
                }`}
              />
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl mb-3">👶</div>
                  <h1 className="text-2xl font-bold">Add a Child</h1>
                  <p className="text-sm text-slate-600 mt-1">Let's start with the basics</p>
                </div>

                <div>
                  <label className="label">Child's Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Emma"
                    className="input text-lg"
                    autoFocus
                    required
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!formData.name.trim()}
                  className="btn btn-primary w-full"
                >
                  Continue →
                </button>
              </div>
            )}

            {/* Step 2: Avatar & Theme */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl mb-3">{formData.avatar_url}</div>
                  <h1 className="text-2xl font-bold">Pick an Avatar & Theme</h1>
                  <p className="text-sm text-slate-600 mt-1">Choose what {formData.name} likes!</p>
                </div>

                {/* Avatar Selection */}
                <div>
                  <label className="label">Choose an Avatar</label>
                  <div className="grid grid-cols-8 gap-2">
                    {AVATARS.map(avatar => (
                      <button
                        key={avatar}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, avatar_url: avatar }))}
                        className={`text-3xl p-3 rounded-xl border-2 transition-all hover:scale-110 ${
                          formData.avatar_url === avatar
                            ? 'border-blue-500 bg-blue-50 scale-110'
                            : 'border-slate-200'
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Selection */}
                <div>
                  <label className="label">Choose a Color Theme</label>
                  <div className="grid grid-cols-2 gap-3">
                    {THEMES.map(theme => (
                      <button
                        key={theme.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, theme: theme.value }))}
                        className={`p-4 rounded-xl border-2 transition-all ${
                          formData.theme === theme.value
                            ? 'border-slate-900 scale-105'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`h-12 rounded-lg bg-gradient-to-r ${theme.gradient} mb-2`} />
                        <div className="text-sm font-medium">{theme.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn btn-ghost flex-1"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="btn btn-primary flex-1"
                  >
                    Continue →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: PIN Setup */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl mb-3">🔐</div>
                  <h1 className="text-2xl font-bold">Set Up a PIN</h1>
                  <p className="text-sm text-slate-600 mt-1">
                    {formData.name} will use this 4-digit PIN to log in
                  </p>
                </div>

                <div>
                  <label className="label">Create 4-Digit PIN *</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength="4"
                    value={formData.pin}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      pin: e.target.value.replace(/[^0-9]/g, '') 
                    }))}
                    placeholder="••••"
                    className="input text-center text-2xl tracking-widest"
                    required
                  />
                </div>

                <div>
                  <label className="label">Confirm PIN *</label>
                  <input
                    type="password"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength="4"
                    value={formData.confirmPin}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      confirmPin: e.target.value.replace(/[^0-9]/g, '') 
                    }))}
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
                    onClick={() => setStep(2)}
                    className="btn btn-ghost flex-1"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || formData.pin.length !== 4 || formData.confirmPin.length !== 4}
                    className="btn btn-primary flex-1"
                  >
                    {loading ? 'Creating...' : '✨ Create Child Profile'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}