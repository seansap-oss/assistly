# Assistly Database and Entity Plan

This is the Stage 1 design contract; migrations and row-level policies begin in Stage 2.

## Identity and commercial

- `users`, `profiles`, `user_preferences`
- `plans`, `subscriptions`, `modules`, `module_prices`, `user_modules`, `entitlements`
- `ai_usage`, `credit_ledger`, `billing_events`, `invoices`

## Sources and permissions

- `connectors`, `user_connectors`, `source_permissions`, `source_sync_runs`
- Capability columns/JSON cover API, OAuth, RSS, commercial use, summarization, thumbnails, embeds, full text, link-out, attribution and private-data support.

## Organization and normalized content

- `channels`, `channel_sources`, `channel_topics`, `channel_exclusions`
- `content_items`, `content_media`, `content_entities`, `entities`, `content_tags`, `tags`
- `saved_items`, `notes`, `content_duplicates`
- `content_items` follows the specification’s universal object: owner, source/external identifiers, URLs, author, title/body/excerpt/summary, media, timestamps, taxonomy, language/country, priority, sentiment, trend, state, rights and raw metadata.

## Intelligence and delivery

- `ai_conversations`, `ai_messages`, `ai_reports`, `ai_usage`
- `trend_topics`, `trend_snapshots`
- `alerts`, `alert_rules`, `notifications`
- `daily_digests`, `reports`, `report_deliveries`
- `automation_rules`, `automation_runs`

## Governance

- `audit_logs`, `data_export_requests`, `account_deletion_requests`, `consents`

## Index strategy

- Composite owner/time indexes on all user-scoped records.
- Unique `(connector_id, external_id)` where the upstream identifier is stable.
- URL fingerprint and content fingerprint indexes for deduplication.
- Full-text index on title, excerpt, summary and tags; vector column/index later when semantic search is enabled.
- Partial indexes for unread, saved, requires-action, active alerts and pending jobs.
- All user-scoped tables receive row-level policies; service-role jobs remain narrowly scoped and audited.
