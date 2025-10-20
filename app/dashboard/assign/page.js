'use client'

import { useState, useEffect } from 'react'

export default function AssignChoresPage() {
  const [children, setChildren] = useState([])
  const [chores, setChores] = useState([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  
  const [selectedChild, setSelectedChild] = useState(null)
  const [selectedChores, setSelectedChores] = useState([])
  const [dueDate, setDueDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/children/list').then(r => r.json()),
      fetch('/api/chores/list').then(r => r.json())
    ])
      .then(([childData, choreData]) => {
        setChildren(childData.children || [])
        setChores(choreData.chores || [])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  const toggleChore = (choreId) => {
    setSelectedChores(prev =>
      prev.includes(choreId)
        ? prev.filter(id => id !== choreId)
        : [...prev, choreId]
    )
  }

  const handleAssign = async () => {
    if (!selectedChild || selectedChores.length === 0) {
      setMessage({ type: 'error', text: 'Please select a child and at least one chore' })
      return
    }

    setAssigning(true)
    setMessage({ type: '', text: '' })

    try {
      const res = await fetch('/api/assignments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: selectedChild,
          choreIds: selectedChores,
          dueDate
        })
      })

      if (!res.ok) {
        throw new Error('Failed to assign chores')
      }

      setMessage({ type: 'success', text: `✨ Successfully assigned ${selectedChores.length} chore(s)!` })
      setSelectedChores([])
      
      // Auto-clear success message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000)
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setAssigning(false)
    }
  }

  const selectedChildData = children.find(c => c.id === selectedChild)
  const totalPoints = selectedChores.reduce((sum, choreId) => {
    const chore = chores.find(c => c.id === choreId)
    return sum + (chore?.value_points || 0)
  }, 0)

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-5xl mb-4 animate-bounce">⏳</div>
            <p className="text-slate-600">Loading...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Assign Chores</h1>
        <p className="text-sm text-slate-600 mt-1">Choose a child and the chores you want to assign</p>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`p-4 rounded-xl border-2 ${
          message.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message.text}
        </div>
      )}

      {/* Empty States */}
      {children.length === 0 && (
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-6xl mb-4">👶</div>
            <h2 className="text-xl font-semibold mb-2">No children yet!</h2>
            <p className="text-slate-600 mb-6">Add a child first before assigning chores</p>
            <a href="/children/new" className="btn btn-primary">Add a Child</a>
          </div>
        </div>
      )}

      {chores.length === 0 && children.length > 0 && (
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-6xl mb-4">✨</div>
            <h2 className="text-xl font-semibold mb-2">No chores yet!</h2>
            <p className="text-slate-600 mb-6">Create some chore templates first</p>
            <a href="/dashboard/chores/new" className="btn btn-primary">Create a Chore</a>
          </div>
        </div>
      )}

      {/* Assignment Form */}
      {children.length > 0 && chores.length > 0 && (
        <div className="grid md:grid-cols-3 gap-6">
          {/* Left: Child Selection */}
          <div className="md:col-span-1 space-y-4">
            <div className="card">
              <div className="card-body">
                <h2 className="font-semibold mb-3">1. Select Child</h2>
                <div className="space-y-2">
                  {children.map(child => (
                    <button
                      key={child.id}
                      onClick={() => setSelectedChild(child.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${
                        selectedChild === child.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-3xl">{child.avatar_url || '😊'}</div>
                      <div className="flex-1 text-left">
                        <div className="font-medium">{child.name}</div>
                        <div className="text-xs text-slate-600">⭐ {child.points || 0} pts</div>
                      </div>
                      {selectedChild === child.id && (
                        <div className="text-blue-500">✓</div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Due Date */}
            <div className="card">
              <div className="card-body">
                <label className="label">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="input"
                />
              </div>
            </div>

            {/* Summary */}
            {selectedChild && selectedChores.length > 0 && (
              <div className="card bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <div className="card-body">
                  <div className="text-center">
                    <div className="text-4xl mb-2">{selectedChildData?.avatar_url || '😊'}</div>
                    <div className="font-semibold">{selectedChildData?.name}</div>
                    <div className="text-2xl font-bold text-purple-600 my-2">
                      {selectedChores.length} chore{selectedChores.length !== 1 ? 's' : ''}
                    </div>
                    <div className="text-sm text-slate-600">
                      Worth ⭐ {totalPoints} points
                    </div>
                  </div>
                  <button
                    onClick={handleAssign}
                    disabled={assigning}
                    className="btn btn-primary w-full mt-4"
                  >
                    {assigning ? 'Assigning...' : '✨ Assign Chores'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Chore Selection */}
          <div className="md:col-span-2">
            <div className="card">
              <div className="card-body">
                <h2 className="font-semibold mb-4">2. Select Chores</h2>
                
                {!selectedChild ? (
                  <div className="text-center py-12 text-slate-400">
                    <div className="text-5xl mb-3">👈</div>
                    <p>Select a child first</p>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {chores.map(chore => {
                      const isSelected = selectedChores.includes(chore.id)
                      
                      return (
                        <button
                          key={chore.id}
                          onClick={() => toggleChore(chore.id)}
                          className={`text-left p-4 rounded-xl border-2 transition-all ${
                            isSelected
                              ? 'border-purple-500 bg-purple-50'
                              : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                              isSelected
                                ? 'border-purple-500 bg-purple-500'
                                : 'border-slate-300'
                            }`}>
                              {isSelected && (
                                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                            
                            <div className="flex-1">
                              <div className="font-medium">{chore.title}</div>
                              {chore.description && (
                                <div className="text-sm text-slate-600 mt-1 line-clamp-1">
                                  {chore.description}
                                </div>
                              )}
                            </div>
                            
                            <div className="text-right">
                              <div className="font-bold text-blue-600">+{chore.value_points}</div>
                              <div className="text-xs text-slate-500 capitalize">{chore.cadence}</div>
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}