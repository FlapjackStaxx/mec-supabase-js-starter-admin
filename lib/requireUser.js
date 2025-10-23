// lib/requireUser.js
import { getServerClient } from './supabaseServer'
import { redirect } from 'next/navigation'

/**
 * Server-only helper that ensures an authenticated user.
 * Redirects to /login when unauthenticated.
 */
export async function requireUser() {
  const supa = await getServerClient()
  const { data: { user }, error } = await supa.auth.getUser()
  if (error || !user) {
    redirect('/login') // preserves clean server flow
  }
  return { supa, user }
}
