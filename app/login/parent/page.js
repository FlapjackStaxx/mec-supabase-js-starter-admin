'use client'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { getBrowserClient } from '../../../lib/supabaseClient'

export default function ParentLoginPage() {
  const sp = useSearchParams()
  const redirectTo = sp.get('redirect') || '/dashboard'
  const [tab, setTab] = useState('signin') // signin or signup
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // ❌ REMOVE THIS LINE - don't call it here
  // const supa = getBrowserClient()

  useEffect(() => {
    const supa = getBrowserClient() // ✅ Call it inside useEffect instead
    supa.auth.getSession().then(({ data }) => {
      if (data?.session) window.location.replace(redirectTo)
    })
  }, [redirectTo])

  async function handleEmailAuth(e) {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)

    const supa = getBrowserClient() // ✅ Call it here too

    try {
      let result
      if (tab === 'signin') {
        result = await supa.auth.signInWithPassword({ email, password })
      } else {
        result = await supa.auth.signUp({ 
          email, 
          password,
          options: {
            data: {
              role: 'parent'
            }
          }
        })
      }

      if (result.error) {
        setErrorMsg(result.error.message)
        setLoading(false)
        return
      }

      await new Promise(r => setTimeout(r, 500))
      window.location.href = tab === 'signup' ? '/onboarding' : redirectTo
    } catch (err) {
      setErrorMsg(err.message)
      setLoading(false)
    }
  }

  async function handleGoogleAuth() {
    setErrorMsg('')
    const supa = getBrowserClient() // ✅ Call it here
    const { error } = await supa.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })
    if (error) setErrorMsg(error.message)
  }


  return (
    <div className="max-w-md mx-auto">
      <div className="card">
        <div className="card-body">
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">👨‍👩‍👧</div>
            <h1 className="text-2xl font-bold">Parent {tab === 'signin' ? 'Sign In' : 'Sign Up'}</h1>
            <p className="text-sm text-slate-600 mt-1">Manage your family's chores and rewards</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6 p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setTab('signin')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                tab === 'signin'
                  ? 'bg-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab('signup')}
              className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${
                tab === 'signup'
                  ? 'bg-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Google Auth */}
          <button
            onClick={handleGoogleAuth}
            className="btn btn-outline w-full mb-4"
          >
            <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">Or with email</span>
            </div>
          </div>

          {/* Email Auth */}
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="input"
                required
                minLength={6}
              />
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full"
            >
              {loading ? 'Loading...' : (tab === 'signin' ? 'Sign In' : 'Sign Up')}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <a href="/login/child" className="text-sm text-slate-600 hover:text-slate-900 block">
              🎮 Kid? Click here to login
            </a>
            <a href="/" className="text-sm text-slate-600 hover:text-slate-900 block">
              ← Back to home
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}