// app/api/debug-session/route.js
import { getRouteClient } from '../../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

const DEBUG_ENABLED =
  process.env.NODE_ENV !== 'production' &&
  process.env.DEBUG_TOOLS === 'true'

export async function GET() {
  if (!DEBUG_ENABLED) return new Response('Not Found', { status: 404 })

  const supa = await getRouteClient()
  const { data: { user }, error } = await supa.auth.getUser()

  return new Response(
    JSON.stringify({ ok: true, hasUser: !!user, userId: user?.id ?? null, error: error ?? null }, null, 2),
    { headers: { 'content-type': 'application/json' } }
  )
}
