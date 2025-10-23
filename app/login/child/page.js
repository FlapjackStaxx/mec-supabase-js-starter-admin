'use client'
import { useEffect } from 'react'

export default function ChildLoginRedirect() {
  useEffect(() => {
    // Redirect to kiosk
    window.location.href = '/kiosk'
  }, [])

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">🎮</div>
        <p className="text-slate-600">Redirecting to kid login...</p>
      </div>
    </div>
  )
}