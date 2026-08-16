"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  FileText,
  Filter,
  Info,
  MinusCircle,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  WalletCards,
  Zap,
} from "lucide-react";
import { Badge, Button, Card, Modal, SectionHeading, Toggle } from "@/components/ui";
import { useBilling } from "@/components/billing-provider";
import { getPlan, money, moduleCatalog, plans, type AssistlyModule, type PlanId } from "@/lib/billing/catalog";

type Notify = (message: string) => void;
type CheckoutTarget = { kind: "module"; module: AssistlyModule } | { kind: "plan"; planId: PlanId } | null;

export function ModuleMarketplace({ notify }: { notify: Notify }) {
  const billing = useBilling();
  const [tab, setTab] = useState("For You");
  const [query, setQuery] = useState("");
  const [checkout, setCheckout] = useState<CheckoutTarget>(null);
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(moduleCatalog.map((item) => item.category)))];

  const visibleModules = useMemo(() => moduleCatalog.filter((module) => {
    if (tab === "Popular" && !module.popular) return false;
    if (tab === "My Modules" && !billing.installedModuleIds.includes(module.id)) return false;
    if (category !== "All" && module.category !== category) return false;
    return `${module.name} ${module.category} ${module.description}`.toLowerCase().includes(query.toLowerCase());
  }), [billing.installedModuleIds, category, query, tab]);

  const confirmCheckout = () => {
    if (!checkout) return;
    const message = checkout.kind === "module"
      ? billing.confirmModuleSelection(checkout.module.id)
      : billing.confirmPlanSelection(checkout.planId);
    setCheckout(null);
    notify(message);
  };

  return <div className="stack commerce-stack">
    <Card className="module-hero stage3-module-hero">
      <div><span className="eyebrow">Pay less · Get more</span><h2>Your information OS, built around you.</h2><p>Choose individual modules or let Assistly compare them with a bundle. Stage 3 checkout is a no-charge preview until a payment provider is connected.</p></div>
      <div><strong>{billing.installedModuleIds.length}</strong><span>installed<br />modules</span></div>
    </Card>

    <Card className="commerce-toolbar">
      <label><Search size={17} /><input aria-label="Search modules" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search all modules..." /></label>
      <div className="segmented" aria-label="Module views">{["For You", "Popular", "All Modules", "My Modules"].map((name) => <button key={name} className={tab === name ? "is-active" : ""} onClick={() => setTab(name)}>{name}</button>)}</div>
      <label className="category-select"><Filter size={15} /><select aria-label="Filter module category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((name) => <option key={name}>{name}</option>)}</select></label>
    </Card>

    <Card className="stage3-bundle-banner">
      <span className="bundle-spark"><Sparkles size={23} /></span>
      <div><Badge tone="violet">Smart bundle</Badge><h3>{billing.bundle.recommended.name} is the best fit for {billing.installedModuleIds.length} modules.</h3><p>Individual total: {money(billing.bundle.standaloneCents)}/month. {billing.bundle.savingsCents > 0 ? `Bundle saving: ${money(billing.bundle.savingsCents)}/month.` : "Your current selection is cheaper individually."}</p></div>
      <Button onClick={() => setCheckout({ kind: "plan", planId: billing.bundle.recommended.id })}>Review bundle <ArrowRight size={15} /></Button>
    </Card>

    <div className="module-grid stage3-module-grid">{visibleModules.map((module) => {
      const installed = billing.installedModuleIds.includes(module.id);
      const enabled = installed && !billing.disabledModuleIds.includes(module.id);
      return <Card className={`module-card stage3-module-card ${installed ? "is-installed" : ""}`} key={module.id}>
        <div className="module-card-head"><span>{module.icon}</span><div>{module.popular && <Badge tone="violet">Popular</Badge>}{installed && <Badge tone={enabled ? "green" : "amber"}>{enabled ? "Enabled" : "Paused"}</Badge>}</div></div>
        <small className="module-category">{module.category}</small><h3>{module.name}</h3><p>{module.description}</p>
        {installed && <div className="module-entitlement"><span>{enabled ? "Shown across Assistly" : "Installed but hidden"}</span><Toggle checked={enabled} onChange={() => notify(billing.toggleModule(module.id))} label={`${enabled ? "Disable" : "Enable"} ${module.name}`} /></div>}
        <div className="module-price"><span><strong>{money(module.priceCents)}</strong><small>/ month</small></span>{installed ? <button className="module-remove" onClick={() => notify(billing.removeModule(module.id))}><MinusCircle size={15} /> Remove</button> : <Button onClick={() => setCheckout({ kind: "module", module })}><Plus size={16} /> Add</Button>}</div>
      </Card>;
    })}</div>
    {visibleModules.length === 0 && <Card className="commerce-empty"><span>🔎</span><h3>No modules match</h3><p>Try another search, view or category.</p><Button variant="secondary" onClick={() => { setQuery(""); setCategory("All"); setTab("All Modules"); }}>Show all modules</Button></Card>}

    {checkout && <MockCheckout target={checkout} onClose={() => setCheckout(null)} onConfirm={confirmCheckout} />}
  </div>;
}

export function BillingExperience({ notify }: { notify: Notify }) {
  const billing = useBilling();
  const [checkout, setCheckout] = useState<CheckoutTarget>(null);
  const [showCredits, setShowCredits] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const remaining = Math.max(0, billing.aiAllowance - billing.aiCreditsUsed);

  const confirmCheckout = () => {
    if (!checkout || checkout.kind !== "plan") return;
    notify(billing.confirmPlanSelection(checkout.planId));
    setCheckout(null);
  };

  return <div className="billing-grid stage3-billing-grid">
    <Card className="billing-mode-banner"><ShieldCheck size={20} /><div><strong>Stage 3 mock billing</strong><p>No payment provider is connected. Plan and module selections stay in this browser and never create a charge.</p></div><Badge tone="amber">No live payments</Badge></Card>

    <Card className="current-plan stage3-current-plan"><div className="current-plan-head"><span className="eyebrow">Current preview plan</span><Badge tone="violet">Mock</Badge></div><div className="plan-title"><span><Zap size={25} /></span><div><h2>{billing.currentPlan.name}</h2><p>{billing.currentPlan.description}</p></div><strong>{money(billing.currentPlan.priceCents)}<small>/month</small></strong></div><div className="billing-details"><span><small>Billing status</small><strong>Preview only</strong></span><span><small>Installed modules</small><strong>{billing.installedModuleIds.length}{billing.currentPlan.moduleLimit ? ` of ${billing.currentPlan.moduleLimit} included` : " · unlimited"}</strong></span><span><small>Payment method</small><strong>Not connected</strong></span></div><div className="billing-actions"><Button onClick={() => document.getElementById("plan-comparison")?.scrollIntoView({ behavior: "smooth" })}>Compare plans</Button><Button variant="ghost" onClick={() => setShowCancel(true)}>Cancel plan preview</Button></div></Card>

    <Card className="usage-card stage3-usage-card"><SectionHeading title="AI credits" action={<Badge tone={billing.aiPercent < 80 ? "green" : "amber"}>{billing.aiPercent < 80 ? "On track" : "Running low"}</Badge>} /><div className="usage-ring" style={{ background: `conic-gradient(#6847ff ${billing.aiPercent}%,#e9e5fb 0)` }}><span><strong>{billing.aiPercent}%</strong><small>used</small></span></div><p>{billing.aiCreditsUsed.toLocaleString()} of {billing.aiAllowance.toLocaleString()} monthly credits</p><small>{remaining.toLocaleString()} credits remain. Assistly tracks actions, not model-token complexity.</small><Button variant="secondary" onClick={() => setShowCredits((value) => !value)}>{showCredits ? "Hide usage" : "View usage"}</Button>{showCredits && <div className="credit-details"><span><strong>Ask a question</strong><small>5 credits</small></span><span><strong>Research brief</strong><small>25 credits</small></span><span><strong>Daily digest</strong><small>10 credits</small></span><button onClick={() => notify(billing.addDemoAiUsage())}>Record sample research action</button></div>}</Card>

    <Card className="bundle-card stage3-bundle-card"><span>✨</span><div><Badge tone="violet">Recommended</Badge><h3>{billing.bundle.recommended.id === billing.currentPlanId ? `You’re previewing the best-value ${billing.currentPlan.name} plan.` : `${billing.bundle.recommended.name} may cost less for this selection.`}</h3><p>{billing.installedModuleIds.length} modules cost {money(billing.bundle.standaloneCents)} individually. {billing.bundle.savingsCents > 0 ? `${billing.bundle.recommended.name} saves ${money(billing.bundle.savingsCents)} monthly.` : "Individual pricing is currently the lower option."}</p></div><button onClick={() => setCheckout({ kind: "plan", planId: billing.bundle.recommended.id })}>See the maths <ArrowRight size={16} /></button></Card>

    <Card className="plan-comparison" ><div id="plan-comparison" className="comparison-anchor" /><SectionHeading title="Plans & entitlements" action={<span className="comparison-note">Prices shown monthly</span>} /><div className="plan-grid">{plans.map((plan) => <article className={`plan-option ${plan.id === billing.currentPlanId ? "is-current" : ""} ${plan.recommended ? "is-recommended" : ""}`} key={plan.id}><div className="plan-option-head"><div>{plan.recommended && <Badge tone="violet">Most popular</Badge>}<h3>{plan.name}</h3><p>{plan.description}</p></div>{plan.id === billing.currentPlanId && <CheckCircle2 size={20} />}</div><strong className="plan-option-price">{money(plan.priceCents)}<small>/month</small></strong><ul>{plan.features.map((feature) => <li key={feature}><Check size={14} />{feature}</li>)}</ul><Button variant={plan.id === billing.currentPlanId ? "secondary" : "primary"} disabled={plan.id === billing.currentPlanId} onClick={() => setCheckout({ kind: "plan", planId: plan.id })}>{plan.id === billing.currentPlanId ? "Current preview" : `Choose ${plan.name}`}</Button></article>)}</div></Card>

    <Card className="payment-card"><SectionHeading title="Payment method" /><div className="empty-payment"><CreditCard size={24} /><div><strong>No payment provider connected</strong><p>Add a provider and server-side webhook credentials in a future integration stage before taking money.</p></div></div><Button variant="secondary" onClick={() => notify("Payment methods require a connected payment provider and verified webhook. No card form has been opened.")}>Payment requirements</Button></Card>

    <Card className="invoice-card stage3-history-card"><SectionHeading title="Billing activity" action={<Badge tone="amber">Preview records</Badge>} />{billing.history.length ? <div className="simple-list">{billing.history.map((event) => <button onClick={() => notify(event.detail)} key={event.id}><FileText size={18} /><span><strong>{event.label}</strong><small>{event.createdAt} · {event.detail}</small></span><Info size={16} /></button>)}</div> : <div className="empty-history"><WalletCards size={25} /><div><strong>No production invoices</strong><p>Mock selections will appear here. A real invoice is never generated in Stage 3.</p></div></div>}</Card>

    {checkout && <MockCheckout target={checkout} onClose={() => setCheckout(null)} onConfirm={confirmCheckout} />}
    {showCancel && <Modal title="Cancel plan preview" onClose={() => setShowCancel(false)}><div className="checkout-body"><div className="checkout-warning"><Info size={20} /><div><strong>This affects the mock preview only.</strong><p>No provider subscription exists, so there is no external cancellation to process.</p></div></div><div className="modal-actions"><Button variant="ghost" onClick={() => setShowCancel(false)}>Keep preview</Button><Button variant="danger" onClick={() => { notify(billing.cancelPlanPreview()); setShowCancel(false); }}>Return preview to Free</Button></div></div></Modal>}
  </div>;
}

function MockCheckout({ target, onClose, onConfirm }: { target: Exclude<CheckoutTarget, null>; onClose: () => void; onConfirm: () => void }) {
  const [consented, setConsented] = useState(true);
  const item = target.kind === "module" ? target.module : getPlan(target.planId);
  const name = item.name;
  const price = target.kind === "module" ? item.priceCents : item.priceCents;
  return <Modal title="Stage 3 mock checkout" onClose={onClose}><div className="checkout-body"><div className="checkout-warning"><ShieldCheck size={21} /><div><strong>No payment will be taken.</strong><p>This confirms a browser-only preview selection. It does not create a subscription, entitlement, invoice or charge with an external provider.</p></div></div><div className="checkout-summary"><span>{target.kind === "module" ? target.module.icon : <Zap size={22} />}</span><div><small>{target.kind === "module" ? "Individual module" : "Monthly plan"}</small><strong>{name}</strong></div><strong>{money(price)}<small>/month</small></strong></div><label className="checkout-consent"><input type="checkbox" checked={consented} onChange={(event) => setConsented(event.target.checked)} /><span>I understand this is mock mode and no charge will be made.</span></label><div className="modal-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={!consented} onClick={onConfirm}>Confirm mock selection</Button></div></div></Modal>;
}
