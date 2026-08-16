import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";

const developmentPreviewMeta =
  /<meta(?=[^>]*\bname=["']codex-preview["'])(?=[^>]*\bcontent=["']development["'])[^>]*>/i;

test("renders development preview metadata", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  const response = await worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );

  assert.equal(response.status, 200);
  assert.match(
    response.headers.get("content-type") ?? "",
    /^text\/html\b/i,
  );
  assert.match(await response.text(), developmentPreviewMeta);
});

const assistlyRoutes = [
  ["/login", "Welcome back"],
  ["/register", "Create your Assistly account"],
  ["/forgot-password", "Reset your password"],
  ["/onboarding", "Welcome to Assistly"],
  ["/", "Dashboard"],
  ["/channels", "My Channels"],
  ["/ai-assistant", "AI Assistant"],
  ["/saved", "Saved Items"],
  ["/profile", "Profile"],
  ["/sources", "My Sources"],
  ["/reports", "Reports"],
  ["/automations", "Automations"],
  ["/modules", "Add to Assistly"],
  ["/billing", "Billing &amp; Plans"],
  ["/settings", "Settings"],
  ["/help", "Help &amp; Support"],
];

test("renders every Stage 3 route", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("routes", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const env = { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } };
  const ctx = { waitUntil() {}, passThroughOnException() {} };

  for (const [path, heading] of assistlyRoutes) {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }), env, ctx);
    assert.equal(response.status, 200, `${path} should render`);
    const html = await response.text();
    assert.match(html, /<title>Assistly<\/title>/i);
    assert.ok(html.includes(heading), `${path} should include ${heading}`);
  }
});

test("Stage 2 migration enables per-user row-level security", async () => {
  const migration = await readFile(new URL("../supabase/migrations/001_stage2_accounts.sql", import.meta.url), "utf8");
  for (const table of ["profiles", "user_preferences", "user_interests", "user_starter_modules", "account_audit_log"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
  }
  assert.match(migration, /to authenticated/i);
  assert.match(migration, /select auth\.uid\(\)/i);
  assert.doesNotMatch(migration, /service[_ -]?role\s*=/i);
});

test("Stage 3 migration protects billing and entitlement state", async () => {
  const migration = await readFile(new URL("../supabase/migrations/002_stage3_billing_entitlements.sql", import.meta.url), "utf8");
  for (const table of ["plans", "modules", "module_prices", "subscriptions", "user_modules", "entitlements", "ai_credit_balances", "ai_credit_events", "checkout_intents", "invoices", "billing_events"]) {
    assert.match(migration, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
  }
  assert.match(migration, /status = 'mock_preview'/i);
  assert.match(migration, /provider is null/i);
  assert.match(migration, /security definer/i);
  assert.match(migration, /insufficient AI credits/i);
  assert.doesNotMatch(migration, /for insert to authenticated[\s\S]{0,180}status\s*=\s*'active'/i);
  assert.doesNotMatch(migration, /create policy[^;]+on public\.entitlements for insert to authenticated/i);
});

test("Stage 3 catalogue and UI keep payment mode transparent", async () => {
  const catalog = await readFile(new URL("../lib/billing/catalog.ts", import.meta.url), "utf8");
  const commerce = await readFile(new URL("../components/commerce-experience.tsx", import.meta.url), "utf8");
  assert.equal((catalog.match(/category: "/g) ?? []).length, 25);
  for (const plan of ["free", "basic", "personal_plus", "all_access"]) assert.match(catalog, new RegExp(`id: "${plan}"`));
  assert.match(commerce, /No payment will be taken/i);
  assert.match(commerce, /No production invoices/i);
  assert.doesNotMatch(commerce, /4242|payment succeeded|payment successful/i);
});
