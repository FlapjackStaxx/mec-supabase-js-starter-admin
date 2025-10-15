
import { NextResponse } from 'next/server'
import { getAdminClient } from '../../../../../../lib/supabaseClient'
import { getStripe } from '../../../../../../lib/stripe'
import { requireSuperAdmin } from '../../../../../../lib/adminGuard'

export async function POST(req, { params }) {
  await requireSuperAdmin()
  const { id } = params
  const supa = getAdminClient()
  const { data: sub, error } = await supa.from('subscriptions').select('stripe_subscription_id').eq('id', id).single()
  if (error || !sub) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const stripe = getStripe()
  await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: true })
  await supa.from('subscriptions').update({ cancel_at_period_end: true }).eq('id', id)
  return NextResponse.redirect(new URL('/admin/subscriptions', req.url), { status: 302 })
}
