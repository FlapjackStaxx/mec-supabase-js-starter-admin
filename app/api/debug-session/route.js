// app/api/debug-session/route.js
import { getServerClient } from '../../../lib/supabaseServer'
export async function GET() {
  const supa = getServerClient()
  const { data } = await supa.auth.getSession()
  return new Response(JSON.stringify({ hasSession: !!data?.session }, null, 2), {
    headers: { 'content-type': 'application/json' },
  })
}
