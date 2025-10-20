import { createBrowserClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Browser client (client-side only)
let browserClient
export function getBrowserClient() {
  if (typeof window === 'undefined') {
    throw new Error('getBrowserClient can only be called on the client side')
  }
  if (!browserClient) {
    browserClient = createBrowserClient(url, anon)
  }
  return browserClient
}

// Admin client with service role (server-side only)
let adminClient
export function getAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error('getAdminClient can only be called on the server side')
  }
  if (!adminClient) {
    adminClient = createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
  }
  return adminClient
}