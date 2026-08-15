# Stage 2 — Accounts, Database and Personalization

## Implemented boundary

Stage 2 adds registration, sign-in, sign-out, password recovery, Google OAuth entry, protected workspace gating, profile editing, a five-step onboarding experience, digest preferences and starter module/source choices.

The account UI supports two explicit modes:

- **Live mode** — enabled only when both public Supabase environment variables exist. Sessions use Supabase Auth and user data is stored in row-level-security-protected tables.
- **Demo mode** — enabled when credentials are absent. The UI can be reviewed and onboarding choices are limited to the current browser session. It does not create accounts, send email or claim OAuth is connected.

## Database schema

Apply `supabase/migrations/001_stage2_accounts.sql` to a new Supabase project. It creates:

| Table | Purpose | Isolation key |
| --- | --- | --- |
| `profiles` | display name, location, language, timezone and onboarding status | `id` |
| `user_preferences` | digest schedule, alerts, delivery and appearance | `user_id` |
| `user_interests` | explicit interest choices | `user_id` |
| `user_starter_modules` | onboarding module choices | `user_id` |
| `account_audit_log` | future account-security event boundary | `user_id` |

All tables have row-level security enabled. Policies are restricted to the `authenticated` role and compare `auth.uid()` with the row owner. The user-creation trigger inserts the required profile and preference records. Deleting an Auth user cascades to Stage 2 account data.

## Connect Supabase

1. Create a Supabase project.
2. Open **SQL Editor**, paste the full migration, and run it once.
3. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:5173` while testing. Add your Vercel production URL to allowed redirect URLs before deployment.
4. Copy `.env.example` to `.env.local` and add the project URL plus publishable/anon key.
5. Restart `npm run dev:windows` after changing environment variables.
6. Create two test accounts and verify each account can see only its own rows.

Never put the Supabase service-role key in `.env.local`, browser code, GitHub or Vercel public variables.

## Google OAuth

The Google button becomes a live redirect only after the Google provider is enabled in Supabase and its OAuth client ID/secret are configured there. Add the callback URL shown by Supabase to the Google OAuth client, then include the local and deployed Assistly URLs in the allowed redirect list.

## Production checks required after credentials are supplied

- New account registration and confirmation email.
- Sign-in, page refresh/session restoration and sign-out.
- Password recovery email and redirect.
- Google OAuth consent and return.
- Onboarding writes to all four user-owned tables.
- Cross-user access attempts fail under row-level security.
- Vercel environment variables and production redirect URLs.

Until those checks are completed, live authentication and email/OAuth delivery must be reported as credential-dependent.
