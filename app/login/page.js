'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getBrowserClient } from '../../lib/supabaseClient'

function hasSbCookie() {
  // check any sb-* cookie
  return document.cookie.split('; ').some(r =>
    r.startsWith('sb-access-token=') ||
    r.startsWith('sb-refresh-token=') ||
    /^sb-[^-]+-(access|refresh)-token=/.test(r)
  )
}

export default function LoginPage() {
  const sp = useSearchParams()
  const redirectTo = sp.get('redirect') || '/dashboard'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const supa = getBrowserClient()
    supa.auth.getSession().then(({ data }) => {
      if (data?.session) window.location.replace(redirectTo)
      else setLoading(false)
    })
  }, [redirectTo])

  async function waitForCookie(timeoutMs = 1500) {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (hasSbCookie()) return true
      await new Promise(r => setTimeout(r, 50))
    }
    return false
  }

async function handleSubmit(e) {
  e.preventDefault()
  setErrorMsg('')
  const supa = getBrowserClient()
  const { error } = await supa.auth.signInWithPassword({ email, password })
  if (error) { 
    setErrorMsg(error.message || 'Sign-in failed')
    return 
  }

  // Give Supabase time to set cookies properly
  await new Promise(resolve => setTimeout(resolve, 500))
  
  // Use router push instead of window.location
  window.location.href = redirectTo
}

  if (loading) {
    return (
      <div className="mx-auto max-w-md">
        <div className="card"><div className="card-body">
          <div className="h-5 w-28 bg-slate-200 rounded animate-pulse" />
          <div className="mt-3 h-3 w-56 bg-slate-200 rounded animate-pulse" />
        </div></div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="card">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Sign in</h1>
          <p className="text-sm text-slate-600 mt-1">Use the owner/parent account you created in Supabase.</p>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
            </div>
            {errorMsg && <div className="text-sm text-red-600">{errorMsg}</div>}
            <button className="btn btn-primary" type="submit">Sign in</button>
          </form>
        </div>
      </div>
    </div>
  )
}
