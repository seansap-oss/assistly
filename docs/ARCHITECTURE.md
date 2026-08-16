# Assistly Architecture — Stage 3 Commercial Foundation

## Product boundary

Assistly is one modular Personal AI Information OS, not a collection of separate applications. The responsive web shell is the shared UI for browser, PWA, tablet, Android and iOS packaging. Stage 3 adds plans, a module marketplace, entitlements, AI-credit accounting and a secure billing boundary while the content surfaces still use clearly identified sample data. No AI, connector or production payment integration is claimed.

## Layered architecture

1. **Experience shell** — responsive navigation, route header, accessibility, dialogs, feedback and device-safe navigation.
2. **Feature modules** — dashboard, channels, AI, saved, sources, reports, automations, marketplace, billing, profile, settings and help. Future catalogue modules register metadata rather than creating new applications.
3. **Application services** — future use-cases for onboarding, entitlements, ingestion, normalization, deduplication, search, AI, trends, alerts, reports and billing.
4. **Domain model** — universal content objects, connector capabilities, channels, modules, entitlements, AI usage and audit records.
5. **Adapters** — official OAuth/API clients, RSS, permitted embeds, Share-to-Assistly, user URLs, object storage, job queues, notifications and payments.
6. **Infrastructure** — Supabase Auth plus PostgreSQL row-level isolation for Stage 2, with replaceable background workers, cache and observability boundaries for later stages.

Dependencies point inward: UI calls application services; services use domain interfaces; external providers are adapters. This keeps connector and payment choices replaceable without rebuilding screens.

## Module registry contract

A module will register: `id`, `name`, `icon`, `color`, `description`, `topics`, `categories`, `sourceCapabilities`, `aiBehaviors`, `permissions`, `entitlements`, `priceKeys`, `crossModuleLinks` and `availability`. The same content, saved-item, search, trend, report and AI services serve every module. This design supports the initial 25-module catalogue and 100+ future modules.

## Future stage fit

| Stage | Addition | Foundation already provided |
| --- | --- | --- |
| 2 | Auth, profile, onboarding, database | implemented account gate, secure schema migration and preference UI |
| 3 | Plans, entitlements, billing | implemented catalogue, bundle engine, mock checkout, secure entitlement and credit ledger |
| 4 | Universal content engine | normalized content boundary, source capability model, saved/search UI |
| 5 | Real sources | adapter boundary, source status/configuration UI |
| 6 | AI intelligence | AI conversation shell, contextual action entry points, usage boundary |
| 7 | Trends, digests, alerts | trend/digest/report/automation surfaces and scheduling concepts |
| 8 | Media/video | universal media fields and rights-aware adapter boundary |
| 9 | Catalogue expansion | metadata-driven module registry and reusable cards |
| 10 | PWA/mobile/hardening | responsive shared shell, safe areas, reduced motion, accessibility baseline |

## Security and rights boundaries

- Server-side secrets only; no platform passwords.
- OAuth scopes and connector capabilities are stored and enforced independently.
- Per-user row isolation and permission checks are mandatory in Stage 2.
- Content rendering checks `embedding_allowed`, `full_text_allowed`, `thumbnail_allowed`, `link_out_required` and `attribution_required`.
- Input validation, rate limits, audit logging, connector revocation, export and deletion remain cross-cutting services.

## Stage 2 account boundary

- `AuthProvider` is the only UI-facing session adapter. Workspace components do not depend directly on Supabase.
- `lib/supabase/client.ts` creates a browser client only when the public project URL and publishable/anon key exist.
- The browser never receives a service-role key.
- `supabase/migrations/001_stage2_accounts.sql` creates profiles, preferences, interests, starter modules and an audit boundary with row-level security.
- Anonymous visitors cannot read or write account rows. Authenticated policies compare the current user ID to the row owner.
- Demo mode is deliberately session-only and visibly labelled; it is not presented as production authentication.

## Stage 3 commercial boundary

- `BillingProvider` exposes the UI-facing plan, module and AI-credit state without coupling screens to a payment vendor.
- `lib/billing/catalog.ts` is the offline catalogue mirror; production catalogue values are seeded and versioned by the database migration.
- `supabase/migrations/002_stage3_billing_entitlements.sql` separates catalogue, subscription, entitlement, AI-credit, checkout, invoice and provider-event records.
- Browser policies are read-mostly. A browser cannot activate paid access, complete a checkout, grant an entitlement or manufacture an invoice.
- Mock checkout is session-only, explicitly labelled and creates no charge. A future provider adapter must verify signed webhooks before server code grants access.
- Module metadata remains independent from source adapters, content models and AI behavior, so the approved catalogue and future packages can share the Stage 4–9 core services.

## Project file structure

```text
app/                    route entry, metadata and global design tokens
components/             shared shell, commerce state, brand and reusable UI primitives
lib/                    route registry, auth adapter, billing catalogue, navigation and sample data
docs/                   architecture, routes, data and design contracts
supabase/migrations/     versioned production database migrations
tests/                  rendered-route and artifact checks
db/                     retained deployment database boundary
worker/                  retained deployment runtime
```
