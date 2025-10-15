import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { getStripe } from '../../../../lib/stripe'
import { getAdminClient } from '../../../../lib/supabaseClient'

export async function POST(req) {
  const stripe = getStripe()
  const headersList = await headers() // ← Added await
  const sig = headersList.get('stripe-signature')
  const buf = Buffer.from(await req.arrayBuffer())
  
  let event
  try {
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 })
  }

  const supa = getAdminClient()

  if (event.type === 'checkout.session.completed') {
    // TODO: map session.customer -> billing_customers; create or link household/subscription
  } else if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
    // TODO: update subscriptions table
  }

  return NextResponse.json({ received: true })
}