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
| `/modules` | Add Modules | 25-module catalogue, search, filters, install/enable state, individual prices and bundle recommendation | entitlements/catalogue |
| `/billing` | Billing & Plans | current preview plan, comparison, AI credits, bundle maths, payment readiness and billing activity | billing |
| `/settings` | Settings | notification, appearance, privacy and accounts | preferences/security |
| `/help` | Help & Support | help discovery and support contact | support |

The authenticated workspace routes are gated when Supabase is configured. A new live account must complete `/onboarding` before entering the dashboard. Without Supabase environment variables, account and Stage 3 commerce state use clearly labelled, session-only preview modes. Stage 3 does not process production payments.

Mobile persistent navigation exposes Home, Channels, AI, Saved and Profile. Tablet uses a compact rail. Desktop exposes the complete workspace route map in the fixed sidebar. All three are the same routes and feature components.
