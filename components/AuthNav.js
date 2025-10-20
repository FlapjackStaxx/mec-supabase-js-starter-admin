'use client'
import { useEffect, useState } from 'react'
import { getBrowserClient } from '../lib/supabaseClient'

export default function AuthNav() {
  const [session, setSession] = useState(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const supa = getBrowserClient()

    supa.auth.getSession().then(({ data }) => {
      setSession(data?.session || null)
    })

    const { data: { subscription } } = supa.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })

    return () => {
      subscription?.unsubscribe?.()
    }
  }, [])

  // Don't render anything until mounted on client
  if (!mounted) {
    return (
      <div className="flex items-center gap-3">
        <div className="w-24 h-10 bg-slate-200 rounded animate-pulse" />
      </div>
    )
  }

  async function signOut() {
    const supa = getBrowserClient()
    await supa.auth.signOut()
    window.location.assign('/login')
  }

  return (
    <div className="flex items-center gap-3">
      {session ? (
        <>
          <a href="/dashboard" className="btn btn-primary">Open App</a>
          <button onClick={signOut} className="btn btn-ghost">Sign out</button>
        </>
      ) : (
        <a href="/login" className="btn btn-primary">Sign in</a>
      )}
    </div>
  )
}