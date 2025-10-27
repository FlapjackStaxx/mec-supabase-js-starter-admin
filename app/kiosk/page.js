//app/kiosk/page.js

'use client'

import { useState, useEffect } from 'react'

const THEME_GRADIENTS = {
  blue: 'from-blue-400 via-cyan-300 to-blue-200',
  purple: 'from-purple-400 via-pink-300 to-purple-200',
  green: 'from-green-400 via-emerald-300 to-green-200',
  orange: 'from-orange-400 via-yellow-300 to-orange-200',
}

export default function KioskPage() {
  const [screen, setScreen] = useState('select') // select, pin, dashboard
  const [children, setChildren] = useState([])
  const [selectedChild, setSelectedChild] = useState(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showConfetti, setShowConfetti] = useState(false)

  // Fetch children on mount
  useEffect(() => {
    fetch('/api/kiosk/children')
      .then(res => res.json())
      .then(data => {
        setChildren(data.children || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const handleChildSelect = (child) => {
    setSelectedChild(child)
    setScreen('pin')
    setPin('')
    setError('')
  }

  const handlePinInput = (digit) => {
    if (pin.length < 4) {
      const newPin = pin + digit
      setPin(newPin)
      
      if (newPin.length === 4) {
        // Auto-submit when 4 digits entered
        setTimeout(() => verifyPin(newPin), 100)
      }
    }
  }

  const handlePinDelete = () => {
    setPin(pin.slice(0, -1))
    setError('')
  }

  const verifyPin = async (pinToVerify) => {
    try {
      const res = await fetch('/api/kiosk/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: selectedChild.id,
          pin: pinToVerify
        })
      })

      if (!res.ok) {
        setError('Wrong PIN! Try again')
        setPin('')
        return
      }

      // Login successful - fetch assignments
      const assignRes = await fetch(`/api/kiosk/assignments?childId=${selectedChild.id}`)
      const assignData = await assignRes.json()
      setAssignments(assignData.assignments || [])
      setScreen('dashboard')
    } catch (err) {
      setError('Something went wrong')
      setPin('')
    }
  }

  const handleCompleteChore = async (assignmentId) => {
    try {
      const res = await fetch('/api/kiosk/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId })
      })

      if (res.ok) {
        // Show confetti
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 3000)

        // Update assignments
        setAssignments(prev => prev.map(a => 
          a.id === assignmentId 
            ? { ...a, status: 'completed' }
            : a
        ))
      }
    } catch (err) {
      console.error('Failed to complete chore:', err)
    }
  }

  const handleLogout = () => {
    setScreen('select')
    setSelectedChild(null)
    setPin('')
    setAssignments([])
  }

  const theme = selectedChild?.theme || 'blue'
  const gradient = THEME_GRADIENTS[theme]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">⏳</div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    )
  }

  // Child Selection Screen
  if (screen === 'select') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-black mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Who's Ready to Rock? 🎸
            </h1>
            <p className="text-xl text-slate-600">Pick your profile to get started!</p>
          </div>

          {children.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-xl p-12 text-center">
              <div className="text-6xl mb-4">😢</div>
              <p className="text-xl text-slate-600">No kids added yet!</p>
              <p className="text-sm text-slate-500 mt-2">Ask your parent to add you first.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {children.map(child => (
                <button
                  key={child.id}
                  onClick={() => handleChildSelect(child)}
                  className={`bg-gradient-to-br ${THEME_GRADIENTS[child.theme || 'blue']} rounded-3xl p-8 shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 group`}
                >
                  <div className="text-7xl mb-4 group-hover:scale-110 transition-transform">
                    {child.avatar_url}
                  </div>
                  <div className="text-2xl font-bold text-white drop-shadow-lg">
                    {child.name}
                  </div>
                  <div className="mt-3 bg-white/30 backdrop-blur rounded-full px-4 py-2 text-white font-medium">
                    ⭐ {child.points || 0} points
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // PIN Entry Screen
  if (screen === 'pin') {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${gradient} p-8 flex items-center justify-center`}>
        <div className="max-w-md w-full">
          <button
            onClick={() => setScreen('select')}
            className="mb-6 text-white/80 hover:text-white text-lg flex items-center gap-2"
          >
            ← Go Back
          </button>

          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <div className="text-7xl mb-4">{selectedChild.avatar_url}</div>
              <h2 className="text-3xl font-bold mb-2">Hey {selectedChild.name}! 👋</h2>
              <p className="text-slate-600">Enter your secret PIN</p>
            </div>

            {/* PIN Display */}
            <div className="flex justify-center gap-3 mb-8">
              {[0, 1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold transition-all ${
                    pin.length > i
                      ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white scale-110'
                      : 'bg-slate-100 text-slate-300'
                  }`}
                >
                  {pin.length > i ? '●' : '○'}
                </div>
              ))}
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100 border-2 border-red-300 rounded-2xl text-red-700 text-center font-medium animate-shake">
                {error}
              </div>
            )}

            {/* Number Pad */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                  key={num}
                  onClick={() => handlePinInput(num.toString())}
                  className="h-16 bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 rounded-2xl text-2xl font-bold text-slate-700 active:scale-95 transition-all shadow-md"
                >
                  {num}
                </button>
              ))}
              <div /> {/* Empty space */}
              <button
                onClick={() => handlePinInput('0')}
                className="h-16 bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 rounded-2xl text-2xl font-bold text-slate-700 active:scale-95 transition-all shadow-md"
              >
                0
              </button>
              <button
                onClick={handlePinDelete}
                className="h-16 bg-gradient-to-br from-red-100 to-red-200 hover:from-red-200 hover:to-red-300 rounded-2xl text-xl font-bold text-red-700 active:scale-95 transition-all shadow-md"
              >
                ← Del
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Dashboard Screen
  const pendingChores = assignments.filter(a => a.status === 'assigned')
  const completedChores = assignments.filter(a => a.status === 'completed')
  const totalPoints = selectedChild.points || 0

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gradient} p-6`}>
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute text-3xl animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10%`,
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1 + Math.random()}s`
              }}
            >
              {['🎉', '⭐', '🎊', '✨', '🏆'][Math.floor(Math.random() * 5)]}
            </div>
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="text-6xl">{selectedChild.avatar_url}</div>
            <div>
              <h1 className="text-4xl font-black text-white drop-shadow-lg">
                {selectedChild.name}'s Chores
              </h1>
              <div className="mt-2 bg-white/30 backdrop-blur rounded-full px-4 py-2 inline-flex items-center gap-2 text-white font-bold text-xl">
                ⭐ {totalPoints} Points
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-white/20 backdrop-blur hover:bg-white/30 text-white px-6 py-3 rounded-2xl font-medium transition-all"
          >
            👋 Logout
          </button>
        </div>

        {/* Chores List */}
        {pendingChores.length === 0 && completedChores.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">🎮</div>
            <h2 className="text-3xl font-bold mb-2">All Done!</h2>
            <p className="text-xl text-slate-600">No chores for today. Time to play! 🎉</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Pending Chores */}
            {pendingChores.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm">
                    {pendingChores.length} To Do
                  </span>
                </h2>
                <div className="space-y-3">
                  {pendingChores.map(assignment => (
                    <div
                      key={assignment.id}
                      className="bg-white rounded-2xl shadow-lg p-6 flex items-center gap-4 hover:shadow-xl transition-all"
                    >
                      <button
                        onClick={() => handleCompleteChore(assignment.id)}
                        className="w-16 h-16 rounded-2xl border-4 border-slate-300 hover:border-green-500 hover:bg-green-50 flex items-center justify-center text-3xl transition-all active:scale-95"
                      >
                        ○
                      </button>
                      <div className="flex-1">
                        <h3 className="text-2xl font-bold text-slate-800">
                          {assignment.chore?.title}
                        </h3>
                        {assignment.chore?.description && (
                          <p className="text-slate-600 mt-1">{assignment.chore.description}</p>
                        )}
                      </div>
                      <div className="text-3xl font-black text-blue-600">
                        +{assignment.chore?.value_points}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Chores */}
            {completedChores.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="bg-green-400 text-green-900 px-3 py-1 rounded-full text-sm">
                    ✓ {completedChores.length} Done!
                  </span>
                </h2>
                <div className="space-y-3">
                  {completedChores.map(assignment => (
                    <div
                      key={assignment.id}
                      className="bg-white/70 rounded-2xl p-6 flex items-center gap-4"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-green-500 flex items-center justify-center text-3xl text-white">
                        ✓
                      </div>
                      <div className="flex-1 opacity-75">
                        <h3 className="text-xl font-bold text-slate-700 line-through">
                          {assignment.chore?.title}
                        </h3>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        +{assignment.chore?.value_points} ⭐
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}