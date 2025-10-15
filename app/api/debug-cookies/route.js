// app/api/debug-cookies/route.js
import { cookies } from 'next/headers'
export function GET() {
  const all = cookies().getAll().map(c => ({ name: c.name, hasValue: !!c.value }))
  return new Response(JSON.stringify({ cookies: all }, null, 2), {
    headers: { 'content-type': 'application/json' },
  })
}
