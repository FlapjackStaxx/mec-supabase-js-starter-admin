
# Super Admin Console

This project includes a **Super Admin** section at `/admin` with three areas:
- **Subscriptions**: read and cancel-at-period-end; future: resume, swap price
- **Users & Credentials**: view profiles and trigger **password reset** links
- **Households**: inspect basic household info

## Access Control
- Add your user id to `app_admins` with role `super_admin`:
  ```sql
  insert into app_admins (user_id, role) values ('<your-auth-user-id>', 'super_admin');
  ```
- Server routes call `requireSuperAdmin()` which checks `app_admins` with the **service role** key.
- Service role bypasses RLS and is **server-only**.

## Sensitive Actions
- **Send Password Reset**: uses `supabase.auth.admin.generateLink` and returns an `action_link`. In production, wire this to your email sender.
- **Reset Child PIN**: POST `/api/admin/children/reset-pin` with `{ child_id, new_pin }` to write a new hashed pin.
- **Cancel Subscription**: POST `/api/admin/subscriptions/:id/cancel` updates Stripe and mirrors state in Postgres.

## Notes
- For auditability, consider writing to `audit_logs` on every admin action.
- To prevent misuse, keep `/admin` server-rendered and never expose the service key client-side.
