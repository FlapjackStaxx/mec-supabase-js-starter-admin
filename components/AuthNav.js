'use client'
import { useEffect, useState } from 'react'
import { getBrowserClient } from '../lib/supabaseClient'

export default function AuthNav() {
  const [session, setSession] = useState(null)
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    
    const supa = getBrowserClient()

    supa.auth.getSession().then(({ data }) => {
      setSession(data?.session || null)
      
      // Check if super admin
      if (data?.session) {
        fetch('/api/admin/verify-superadmin')
          .then(r => r.json())
          .then(data => setIsSuperAdmin(data.isSuperAdmin))
          .catch(() => setIsSuperAdmin(false))
      }
    })

    const { data: { subscription } } = supa.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s) {
        fetch('/api/admin/verify-superadmin')
          .then(r => r.json())
          .then(data => setIsSuperAdmin(data.isSuperAdmin))
          .catch(() => setIsSuperAdmin(false))
      } else {
        setIsSuperAdmin(false)
      }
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
    window.location.assign('/login/parent')
  }

  return (
    <div className="flex items-center gap-3">
      {session ? (
        <>
          <a href="/dashboard" className="btn btn-primary">My Family</a>
          {isSuperAdmin && (
            <a href="/admin" className="btn bg-red-600 hover:bg-red-700 text-white">Admin Panel</a>
          )}
          <button onClick={signOut} className="btn btn-ghost">Sign out</button>
        </>
      ) : (
        <>
          <a href="/login/parent" className="btn btn-outline">Parent Login</a>
          <a href="/login/child" className="btn btn-primary">Kid Login</a>
        </>
      )}
    </div>
  )
}