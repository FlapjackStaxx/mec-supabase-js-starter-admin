'use client'
import { useEffect } from 'react'

export default function LoginRedirect() {
  useEffect(() => {
    // Redirect to parent login by default
    window.location.href = '/login/parent'
  }, [])

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="text-center">
        <div className="text-6xl mb-4 animate-bounce">👋</div>
        <p className="text-slate-600">Redirecting...</p>
      </div>
    </div>
  )
}