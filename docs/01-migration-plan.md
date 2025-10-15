
# Migration Plan (Old Express/MySQL -> Supabase/Next.js)

## What we're keeping
- Children, Tasks(Chores), Assignments, Rewards, Redemptions
- Admin settings (we'll fold into `households` initially)
- Child PIN login (via `child_sessions` token)
- Leaderboard, analytics, approvals
- (Optional) Group chat can be ported later using Supabase Realtime

## Simplifications
- Single auth source: Supabase
- No custom sessions middleware
- RLS guards all data by `household_id`
- Stripe handles subscription; only owners are billed

## Step-by-step
1. Create Supabase project + run migration SQL
2. Implement email/password sign-up for owner (Supabase Auth)
3. Create household row for owner; add `household_members`
4. Import child data; store `pin_hash` (use argon2/bcrypt server-side hashing)
5. Port Task templates -> `chores`
6. Port Assignments to `assignments` with dates & statuses
7. Implement approval flow
8. Connect Stripe Checkout + Webhook -> `subscriptions` table (in a later migration)
9. Storage buckets for avatars and proof images (later step)
