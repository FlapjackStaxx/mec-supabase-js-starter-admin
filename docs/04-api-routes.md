
# API Routes

- `GET /api/stripe/checkout?plan=monthly|yearly` — Redirects to Stripe Checkout
- `POST /api/stripe/webhook` — Receives webhook events
- `POST /api/auth/pin-login` — Exchanges child PIN for a session token

All routes are **JS** only and use server-side helpers.
