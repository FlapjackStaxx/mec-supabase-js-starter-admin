
# Tables & RLS (Overview)

- `profiles` maps to Supabase `auth.users` by `id` (we create row on first login).
- `households` isolates all family data.
- `children` are not auth users; they log in via short-lived `child_sessions` tokens.
- `chores`, `assignments`, `rewards`, `redemptions` scoped by `household_id`.
- RLS policies will:
  - Allow members of a household to select/insert/update rows with the same household id.
  - Block `child_sessions` from public access; only server routes can create them.
