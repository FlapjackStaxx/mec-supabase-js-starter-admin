'use client'
import { createBrowserClient } from '@supabase/ssr'

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let client
export function getBrowserClient() {
  if (!client) client = createBrowserClient(url, anon)
  return client
}
