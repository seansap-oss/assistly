# Assistly Route Map

| Route | Screen | Primary purpose | Later service owner |
| --- | --- | --- | --- |
| `/login` | Sign in | email/password and Google session entry | accounts/auth |
| `/register` | Create account | registration and email-confirmation state | accounts/auth |
| `/forgot-password` | Password recovery | secure recovery-email request | accounts/auth |
| `/onboarding` | Personal setup | interests, starter modules, source and digest preferences | accounts/preferences |
| `/` | Dashboard | priority, trends, digest and AI quick actions | content, trends, digest |
| `/channels` | My Channels | enable, organize and create channels | channels |
| `/ai-assistant` | AI Assistant | contextual conversation and research | AI orchestration |
| `/saved` | Saved Items | search, filter and organize knowledge | saved content/search |
| `/profile` | Profile | identity, location, interests and preferences | accounts |
| `/sources` | My Sources | connector status, permissions and custom URLs | connectors/ingestion |
| `/reports` | Reports | digests, reports and schedules | reports |
| `/automations` | Automations | alert rules and monitoring instructions | alerts/jobs |
| `/modules` | Add Modules | catalogue, install state and prices | entitlements/catalogue |
| `/billing` | Billing & Plans | subscription, AI usage, bundles and invoices | billing |
| `/settings` | Settings | notification, appearance, privacy and accounts | preferences/security |
| `/help` | Help & Support | help discovery and support contact | support |

The authenticated workspace routes are gated when Supabase is configured. A new live account must complete `/onboarding` before entering the dashboard. Without Supabase environment variables, Stage 2 runs in a clearly labelled, non-persistent demo mode for UI review.

Mobile persistent navigation exposes Home, Channels, AI, Saved and Profile. Tablet uses a compact rail. Desktop exposes the complete workspace route map in the fixed sidebar. All three are the same routes and feature components.
