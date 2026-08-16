# Assistly Stage 3 — Plans, Entitlements and Billing

## Delivered boundary

Stage 3 adds the commercial foundation without pretending that money moves. The marketplace, plan comparison, bundle recommendation, installed-module controls, AI-credit meter, billing activity and checkout confirmation are functional in **mock mode**. Mock selections are stored only in the current browser session and every checkout states that no charge, subscription, invoice or production entitlement is created.

No payment provider has been selected or connected. A real card form, successful payment, renewal date and paid invoice are therefore intentionally absent.

## Pricing catalogue

Plans and individual module prices are represented as minor currency units (`1499` = `$14.99`) and seeded into PostgreSQL by `supabase/migrations/002_stage3_billing_entitlements.sql`. The TypeScript catalogue mirrors the seed for offline/demo rendering. In a connected production environment, the database catalogue becomes the source returned by a server-side billing service; UI components must not contain provider price IDs.

The initial catalogue includes the approved 25 modules and four plans: Free, Basic, Personal+ and All Access. The recommendation engine compares the selected modules’ individual monthly total with plans capable of containing the selection.

## Secure entitlement boundary

Apply migrations in order:

1. `001_stage2_accounts.sql`
2. `002_stage3_billing_entitlements.sql`

Stage 3 creates:

- `plans`, `modules`, `module_prices`
- `subscriptions`, `user_modules`, `entitlements`
- `ai_credit_balances`, `ai_credit_events`
- `checkout_intents`, `invoices`, `billing_events`

Row-level security lets authenticated users read their own subscription, entitlement, module, credit, checkout and invoice records. Browser users may create only `mock_preview` checkout intents. There is deliberately no browser policy that can mark a subscription active, complete a checkout, grant a module, create an invoice or write a provider event.

`set_user_module_enabled` can only enable or disable an existing grant. `consume_ai_credits` locks the active balance, is idempotent and rejects insufficient credits. Both functions derive the user from `auth.uid()`.

## Production payment connection (future integration work)

A real payment provider requires all of the following before the UI may claim payment success:

- provider account and restricted server-side API credentials
- products/prices mapped to Assistly catalogue IDs
- server-created checkout sessions
- signed webhook verification
- idempotent provider-event processing
- server-only activation of subscriptions and entitlements
- verified refunds, cancellations, invoices and failure states
- end-to-end sandbox payment tests followed by controlled production tests

Secrets must be stored in the deployment platform’s server environment, never in `NEXT_PUBLIC_*`, source control or browser storage. Stage 3 needs no payment credentials because it does not make payments.

## AI credit model

The product shows understandable action credits rather than model tokens. A plan grants a period allowance, optional purchases add credits and completed actions consume credits through an immutable event ledger. Example action costs in the Stage 3 UI are explanatory preview values; live AI execution and final metering policy arrive with the AI stage.

## Verification

Run from the project root:

```powershell
npm run lint:windows
npm run build:vercel
npm run test:windows
```

Then verify `/modules` and `/billing` at mobile, tablet and desktop widths. Confirm every checkout says **mock**, unchecking checkout consent prevents confirmation, no fake card appears and no production invoice is claimed.
