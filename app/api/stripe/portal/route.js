import { NextResponse } from 'next/server'
import { getStripe } from '../../../../lib/stripe'
import { getServerClient } from '../../../../lib/supabaseServer'

export async function GET() {
  try {
    const supa = await getServerClient()
    const stripe = getStripe()
    
    const { data: { session } } = await supa.auth.getSession()
    if (!session) {
      return NextResponse.redirect(new URL('/login', process.env.NEXT_PUBLIC_SITE_URL))
    }

    // Get billing customer
    const { data: billingCustomer } = await supa
      .from('billing_customers')
      .select('stripe_customer_id')
      .eq('user_id', session.user.id)
      .single()

    if (!billingCustomer?.stripe_customer_id) {
      return NextResponse.json({ error: 'No billing account found' }, { status: 404 })
    }

    // Create portal session
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: billingCustomer.stripe_customer_id,
      return_url: `${process.env.NEXT_PUBLIC_SITE_URL}/settings`,
    })

    return NextResponse.redirect(portalSession.url)
  } catch (error) {
    console.error('Error creating portal session:', error)
    return NextResponse.json({ error: 'Failed to open billing portal' }, { status: 500 })
  }
}