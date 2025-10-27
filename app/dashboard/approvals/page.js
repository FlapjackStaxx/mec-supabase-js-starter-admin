//app/dashboard/approvals/page.js
'use client'
import { useState, useEffect } from 'react'

export default function ApprovalsPage() {
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)

  const loadAssignments = () => {
    fetch('/api/assignments/pending')
      .then(r => r.json())
      .then(data => {
        setAssignments(data.assignments || [])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadAssignments()
  }, [])

  const handleApprove = async (assignmentId, chorePoints) => {
    setProcessing(assignmentId)
    
    try {
      const res = await fetch('/api/assignments/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId, chorePoints })
      })

      if (res.ok) {
        // Remove from list
        setAssignments(prev => prev.filter(a => a.id !== assignmentId))
        
        // Show confetti effect
        celebrate()
      }
    } catch (err) {
      console.error('Failed to approve:', err)
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (assignmentId) => {
    if (!confirm('Are you sure you want to reject this chore?')) return
    
    setProcessing(assignmentId)
    
    try {
      const res = await fetch('/api/assignments/reject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId })
      })

      if (res.ok) {
        setAssignments(prev => prev.filter(a => a.id !== assignmentId))
      }
    } catch (err) {
      console.error('Failed to reject:', err)
    } finally {
      setProcessing(null)
    }
  }

  const celebrate = () => {
    // Simple confetti effect
    const count = 30
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const emoji = ['🎉', '⭐', '✨', '🏆', '👏'][Math.floor(Math.random() * 5)]
        const div = document.createElement('div')
        div.textContent = emoji
        div.style.position = 'fixed'
        div.style.left = `${Math.random() * 100}%`
        div.style.top = '-50px'
        div.style.fontSize = '30px'
        div.style.zIndex = '9999'
        div.style.pointerEvents = 'none'
        div.style.transition = 'all 2s ease-out'
        document.body.appendChild(div)
        
        setTimeout(() => {
          div.style.top = '100vh'
          div.style.opacity = '0'
        }, 10)
        
        setTimeout(() => div.remove(), 2000)
      }, i * 50)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-5xl mb-4 animate-bounce">⏳</div>
            <p className="text-slate-600">Loading approvals...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Pending Approvals</h1>
        <p className="text-sm text-slate-600 mt-1">
          Review completed chores and award points
        </p>
      </div>

      {assignments.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold mb-2">All caught up!</h2>
            <p className="text-slate-600">No chores waiting for approval</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-slate-600">
            {assignments.length} chore{assignments.length !== 1 ? 's' : ''} awaiting review
          </div>

          {assignments.map(assignment => (
            <div key={assignment.id} className="card hover:shadow-lg transition-all">
              <div className="card-body">
                <div className="flex items-start gap-4">
                  {/* Child Avatar */}
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-3xl">
                      {assignment.child?.avatar_url || '😊'}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900">
                          {assignment.chore?.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-1">
                          by <span className="font-medium">{assignment.child?.name}</span>
                        </p>
                        {assignment.chore?.description && (
                          <p className="text-sm text-slate-500 mt-2">
                            {assignment.chore.description}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex-shrink-0 text-right">
                        <div className="text-3xl font-black text-green-600">
                          +{assignment.chore?.value_points}
                        </div>
                        <div className="text-xs text-slate-500 mt-1">points</div>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
                      <div>
                        ✅ Completed: {new Date(assignment.completed_at).toLocaleString()}
                      </div>
                      <div>
                        📅 Due: {new Date(assignment.due_date).toLocaleDateString()}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 mt-4 pt-4 border-t">
                      <button
                        onClick={() => handleApprove(assignment.id, assignment.chore?.value_points)}
                        disabled={processing === assignment.id}
                        className="btn btn-primary flex-1"
                      >
                        {processing === assignment.id ? (
                          '⏳ Approving...'
                        ) : (
                          <>✓ Approve & Award Points</>
                        )}
                      </button>
                      <button
                        onClick={() => handleReject(assignment.id)}
                        disabled={processing === assignment.id}
                        className="btn btn-ghost"
                      >
                        ✗ Reject
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}