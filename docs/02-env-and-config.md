
# Env & Config

Create `.env.local` using the example file.

- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase settings
- `SUPABASE_SERVICE_ROLE_KEY` used only on server-side
- `STRIPE_*` from Stripe Dashboard

**Security:** Never expose `SUPABASE_SERVICE_ROLE_KEY` on the client.
