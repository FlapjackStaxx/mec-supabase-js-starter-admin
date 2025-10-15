'use client'
import { useEffect, useState } from 'react'
import { getBrowserClient } from '../lib/supabaseClient'

export default function AuthNav() {
  const [session, setSession] = useState(null)
  const supa = getBrowserClient()

  useEffect(() => {
    let active = true

    supa.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession(data?.session || null)
    })

    const { data: { subscription } } = supa.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })

    return () => {
      active = false
      subscription?.unsubscribe?.()
    }
  }, [supa])

  async function signOut() {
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
