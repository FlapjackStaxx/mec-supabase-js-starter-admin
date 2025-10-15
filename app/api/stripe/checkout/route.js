
import { NextResponse } from 'next/server'
import { getStripe } from '../../../../lib/stripe'

export async function GET(req) {
  const stripe = getStripe()
  const { searchParams } = new URL(req.url)
  const plan = searchParams.get('plan') || 'monthly'
  const priceId = plan === 'yearly' ? process.env.STRIPE_PRICE_ID_YEARLY : process.env.STRIPE_PRICE_ID_MONTHLY

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_SITE_URL}/dashboard`,
    cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL}`,
    billing_address_collection: 'auto',
    allow_promotion_codes: true
  })
  return NextResponse.redirect(session.url, { status: 303 })
}
