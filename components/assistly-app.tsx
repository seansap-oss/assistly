"use client";

import Link from "next/link";
import { FormEvent, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bell,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Clock3,
  ExternalLink,
  Eye,
  FileChartColumn,
  FileText,
  Filter,
  Headphones,
  Info,
  LockKeyhole,
  Mail,
  Menu,
  MessageCircleQuestion,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  Settings2,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";
import { AssistlyLogo } from "@/components/brand";
import { AccountLoading, AuthScreen, OnboardingFlow } from "@/components/account-experience";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Badge, Button, Card, MiniTrend, Modal, SectionHeading, Toast, Toggle } from "@/components/ui";
import { channels, modules, priorityItems, savedItems, sources, trends } from "@/lib/mock-data";
import { primaryNavigation, routeTitles, secondaryNavigation, validPaths } from "@/lib/navigation";

type ModalName = "search" | "notifications" | "create-channel" | "add-source" | "item" | "support" | null;
type AuthPath = "/login" | "/register" | "/forgot-password";

const authPaths = new Set<AuthPath>(["/login", "/register", "/forgot-password"]);

export function AssistlyApp({ initialPath }: { initialPath: string }) {
  return <AuthProvider><AssistlyGate initialPath={initialPath} /></AuthProvider>;
}

function AssistlyGate({ initialPath }: { initialPath: string }) {
  const { configured, loading, user, profile } = useAuth();
  if (authPaths.has(initialPath as AuthPath)) return <AuthScreen path={initialPath as AuthPath} />;
  if (loading) return <AccountLoading />;
  if (configured && !user) return <AuthScreen path="/login" />;
  if (initialPath === "/onboarding" || (configured && user && !profile?.onboardingComplete)) return <OnboardingFlow key={`${user?.id}:${profile?.displayName}:${profile?.onboardingComplete}`} />;
  return <AssistlyWorkspace initialPath={initialPath} />;
}

function AssistlyWorkspace({ initialPath }: { initialPath: string }) {
  const { user, profile } = useAuth();
  const path = validPaths.has(initialPath) ? initialPath : "/";
  const [mobileMenu, setMobileMenu] = useState(false);
  const [modal, setModal] = useState<ModalName>(null);
  const [toast, setToast] = useState("");
  const page = routeTitles[path];
  const displayName = profile?.displayName || user?.displayName || "Assistly User";
  const shortName = displayName.trim().split(/\s+/)[0] || "there";
  const userInitials = displayName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "A";
  const eyebrow = path === "/" ? `Good Morning, ${shortName} ☀️ · Sunday, 16 August` : page.eyebrow;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  return (
    <div className="app-shell">
      <DesktopSidebar path={path} displayName={displayName} email={user?.email ?? ""} initials={userInitials} />
      <MobileDrawer open={mobileMenu} path={path} onClose={() => setMobileMenu(false)} />
      <main className="app-main">
        <header className="topbar">
          <button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={21} /></button>
          <Link href="/" className="mobile-brand"><AssistlyLogo /></Link>
          <button className="global-search" onClick={() => setModal("search")}><Search size={18} /><span>Search anything...</span><kbd>⌘ K</kbd></button>
          <div className="topbar-actions">
            <button className="icon-button notification-button" aria-label="Open notifications" onClick={() => setModal("notifications")}><Bell size={20} /><span /></button>
            <Link className="avatar-button" href="/profile" aria-label="Open profile"><span>{userInitials}</span><div><strong>{shortName}</strong><small>Personal+</small></div><ChevronDown size={15} /></Link>
          </div>
        </header>

        <div className="page-wrap">
          <div className="page-heading">
            <div><span className="eyebrow">{eyebrow}</span><h1>{page.title}</h1></div>
            {path === "/" && <Button variant="secondary" onClick={() => setModal("search")}><Sparkles size={17} /> Ask Assistly</Button>}
          </div>
          <PageContent path={path} notify={notify} openModal={setModal} />
        </div>
      </main>
      <MobileNavigation path={path} />
      {modal === "search" && <SearchModal onClose={() => setModal(null)} notify={notify} />}
      {modal === "notifications" && <NotificationsModal onClose={() => setModal(null)} notify={notify} />}
      {modal === "create-channel" && <CreateChannelModal onClose={() => setModal(null)} notify={notify} />}
      {modal === "add-source" && <AddSourceModal onClose={() => setModal(null)} notify={notify} />}
      {modal === "item" && <ItemModal onClose={() => setModal(null)} notify={notify} />}
      {modal === "support" && <SupportModal onClose={() => setModal(null)} notify={notify} />}
      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}

function DesktopSidebar({ path, displayName, email, initials }: { path: string; displayName: string; email: string; initials: string }) {
  return (
    <aside className="sidebar">
      <Link href="/" className="sidebar-brand"><AssistlyLogo /></Link>
      <nav aria-label="Primary navigation">
        <span className="nav-caption">Workspace</span>
        {primaryNavigation.map((item) => <NavItem key={item.href} item={item} active={path === item.href} />)}
        <span className="nav-caption nav-caption--spaced">Manage</span>
        {secondaryNavigation.map((item) => <NavItem key={item.href} item={item} active={path === item.href} />)}
      </nav>
      <Link href="/billing" className="plan-card">
        <span className="plan-icon"><Zap size={16} /></span>
        <span><small>Current plan</small><strong>Personal+</strong><em>62% AI usage</em></span>
        <span className="plan-progress"><i /></span>
      </Link>
      <Link href="/profile" className="sidebar-user"><span className="avatar">{initials}</span><span><strong>{displayName}</strong><small>{email}</small></span><MoreHorizontal size={17} /></Link>
    </aside>
  );
}

function NavItem({ item, active, onClick }: { item: (typeof primaryNavigation)[number] | (typeof secondaryNavigation)[number]; active: boolean; onClick?: () => void }) {
  const Icon = item.icon;
  return <Link onClick={onClick} className={`nav-item ${active ? "is-active" : ""} ${"featured" in item && item.featured ? "is-featured" : ""}`} href={item.href}><Icon size={19} /><span>{item.label}</span>{active && <i />}</Link>;
}

function MobileDrawer({ open, path, onClose }: { open: boolean; path: string; onClose: () => void }) {
  if (!open) return null;
  return <div className="drawer-backdrop" onMouseDown={(event) => event.currentTarget === event.target && onClose()}><aside className="mobile-drawer"><div className="drawer-head"><AssistlyLogo /><button className="icon-button" onClick={onClose}><X size={20} /></button></div><nav>{[...primaryNavigation, ...secondaryNavigation].map((item) => <NavItem key={item.href} item={item} active={path === item.href} onClick={onClose} />)}</nav></aside></div>;
}

function MobileNavigation({ path }: { path: string }) {
  return <nav className="mobile-nav" aria-label="Mobile navigation">{primaryNavigation.map((item) => { const Icon = item.icon; const featured = "featured" in item && item.featured; return <Link key={item.href} href={item.href} className={`${path === item.href ? "is-active" : ""} ${featured ? "is-ai" : ""}`}><span><Icon size={featured ? 25 : 21} /></span><small>{item.shortLabel ?? item.label}</small></Link>; })}</nav>;
}

function PageContent({ path, notify, openModal }: { path: string; notify: (message: string) => void; openModal: (modal: ModalName) => void }) {
  switch (path) {
    case "/channels": return <ChannelsPage notify={notify} openModal={openModal} />;
    case "/ai-assistant": return <AiPage notify={notify} />;
    case "/saved": return <SavedPage notify={notify} />;
    case "/profile": return <ProfilePage notify={notify} />;
    case "/sources": return <SourcesPage notify={notify} openModal={openModal} />;
    case "/reports": return <ReportsPage notify={notify} />;
    case "/automations": return <AutomationsPage notify={notify} />;
    case "/modules": return <ModulesPage notify={notify} />;
    case "/billing": return <BillingPage notify={notify} />;
    case "/settings": return <SettingsPage notify={notify} />;
    case "/help": return <HelpPage openModal={openModal} />;
    default: return <Dashboard notify={notify} openModal={openModal} />;
  }
}

function Dashboard({ notify, openModal }: { notify: (message: string) => void; openModal: (modal: ModalName) => void }) {
  const [saved, setSaved] = useState<number[]>([2]);
  const toggleSaved = (id: number) => { setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]); notify(saved.includes(id) ? "Removed from Saved" : "Saved to your library"); };
  return (
    <div className="dashboard-grid">
      <section className="metrics" aria-label="Priority summary">
        <Metric label="Important" value="24" tone="red" icon={<CircleAlert size={18} />} />
        <Metric label="Less Important" value="36" tone="amber" icon={<Clock3 size={18} />} />
        <Metric label="Others" value="58" tone="blue" icon={<Info size={18} />} />
        <Metric label="Total" value="118" tone="violet" icon={<Sparkles size={18} />} />
      </section>
      <div className="dashboard-main">
        <Card className="priority-card">
          <SectionHeading icon="⚡" title="Top Priority" action={<Link href="/channels">View all <ChevronRight size={15} /></Link>} />
          <div className="priority-list">{priorityItems.map((item) => <article className="priority-item" key={item.id}><span className={`source-icon source-icon--${item.level}`}>{item.icon}</span><button className="priority-copy" onClick={() => openModal("item")}><strong>{item.title}</strong><span>{item.source} · {item.time}</span></button><Badge tone={item.level === "critical" ? "red" : item.level === "important" ? "amber" : "blue"}>{item.tag}</Badge><button className="save-button" aria-label="Save item" onClick={() => toggleSaved(item.id)}>{saved.includes(item.id) ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}</button></article>)}</div>
        </Card>
        <Card className="trends-card">
          <SectionHeading icon="🔥" title="What’s Trending" action={<button onClick={() => notify("Trend timeframe set to 24 hours")}>24 hours <ChevronDown size={14} /></button>} />
          <div className="trend-list">{trends.map((trend, index) => <button className="trend-row" key={trend.title} onClick={() => notify(`${trend.title}: ${trend.sources} sources grouped`)}><span className="trend-rank">{index + 1}</span><span className="trend-icon">{trend.icon}</span><span className="trend-copy"><strong>{trend.title}</strong><small>{trend.sources} sources · {trend.category}</small></span><MiniTrend points={trend.points} /><span className="trend-change">{trend.change}</span></button>)}</div>
        </Card>
      </div>
      <Card className="quick-actions-card">
        <SectionHeading icon="✨" title="AI Quick Actions" />
        <div className="quick-actions">
          {[{ icon: MessageCircleQuestion, label: "Ask Anything", hint: "Across all your sources" }, { icon: Search, label: "Research", hint: "Explore a topic deeply" }, { icon: FileText, label: "Summarize", hint: "Turn noise into clarity" }, { icon: SlidersHorizontal, label: "Compare", hint: "See differences quickly" }, { icon: TrendingUp, label: "What’s Trending", hint: "Find rising signals" }].map(({ icon: Icon, label, hint }) => <Link href="/ai-assistant" className="quick-action" key={label}><span><Icon size={20} /></span><span><strong>{label}</strong><small>{hint}</small></span><ArrowRight size={17} /></Link>)}
        </div>
      </Card>
      <Card className="digest-card"><div className="digest-icon"><FileChartColumn size={23} /></div><div><span className="eyebrow">Next digest · Tomorrow 8:00 AM</span><h3>Your daily brief is ready when you are.</h3><p>Business, markets, technology, travel and the topics you follow—summarized in minutes.</p></div><Link href="/reports" className="text-link">Manage digest <ArrowRight size={16} /></Link></Card>
    </div>
  );
}

function Metric({ label, value, tone, icon }: { label: string; value: string; tone: string; icon: React.ReactNode }) {
  return <article className={`metric metric--${tone}`}><span className="metric-icon">{icon}</span><div><strong>{value}</strong><small>{label}</small></div><i /></article>;
}

function ChannelsPage({ notify, openModal }: { notify: (message: string) => void; openModal: (modal: ModalName) => void }) {
  const [tab, setTab] = useState("All"); const [enabled, setEnabled] = useState(channels.map((_, i) => i < 8));
  return <div className="stack"><div className="page-actions"><div className="segmented">{["All", "My Channels", "Featured"].map((name) => <button className={tab === name ? "is-active" : ""} onClick={() => setTab(name)} key={name}>{name}</button>)}</div><Button onClick={() => openModal("create-channel")}><Plus size={17} /> Create Channel</Button></div><div className="channel-grid">{channels.map(([icon, name, count, color], index) => <Card className="channel-card" key={name}><div className="channel-card-top"><span className="channel-icon" style={{ "--channel-color": color } as React.CSSProperties}>{icon}</span><button aria-label={`More options for ${name}`} onClick={() => notify(`${name} channel options opened`)}><MoreHorizontal size={19} /></button></div><h3>{name}</h3><p>{count} new updates</p><div className="channel-footer"><span>{enabled[index] ? "On your dashboard" : "Channel paused"}</span><Toggle label={`Toggle ${name}`} checked={enabled[index]} onChange={() => setEnabled((items) => items.map((value, i) => i === index ? !value : value))} /></div></Card>)}</div><Card className="information-banner"><span><Sparkles size={20} /></span><div><strong>Channels learn from explicit choices.</strong><p>Reorder, pin and tune topics without changing the core source connections.</p></div><button onClick={() => notify("Channel personalization overview opened")}>How it works <ArrowRight size={15} /></button></Card></div>;
}

function AiPage({ notify }: { notify: (message: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null); const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const setPrompt = (prompt: string) => { if (inputRef.current) { inputRef.current.value = prompt; inputRef.current.focus(); } };
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const prompt = inputRef.current?.value.trim() ?? ""; if (!prompt) return; setMessages((current) => [...current, { role: "user", text: prompt }, { role: "assistant", text: "Stage 1 sample: I can organize that request now. Source-grounded AI answers will be connected in Stage 6, so no live research has been claimed here." }]); if (inputRef.current) inputRef.current.value = ""; };
  return <div className="ai-layout"><Card className="ai-conversation"><div className="ai-hero"><div className="ai-orb"><Sparkles size={29} /></div><span className="eyebrow">Assistly AI</span><h2>Hi John 👋<br />How can I help you today?</h2><p>Ask across your sources, channels and saved research.</p></div>{messages.length > 0 && <div className="messages">{messages.map((message, index) => <div key={index} className={`message message--${message.role}`}>{message.role === "assistant" && <span className="tiny-ai"><Sparkles size={14} /></span>}<p>{message.text}</p></div>)}</div>}<div className="prompt-chips">{["What needs my attention?", "Research Japan travel", "Summarize my business updates", "What’s trending today?"].map((prompt) => <button onClick={() => setPrompt(prompt)} key={prompt}>{prompt}</button>)}</div><form className="ai-composer" onSubmit={submit}><button type="button" aria-label="Add attachment" onClick={() => notify("Attachments are planned for the AI integration stage")}><Plus size={20} /></button><input ref={inputRef} name="prompt" placeholder="Ask me anything..." aria-label="Ask Assistly" /><button type="button" aria-label="Voice input" onClick={() => notify("Voice input is planned for a later stage")}><Headphones size={19} /></button><button className="send-button" aria-label="Send" type="submit"><Send size={18} /></button></form><small className="ai-disclaimer">Stage 1 uses clearly labelled sample responses. Live AI and source citations arrive in Stage 6.</small></Card><aside className="ai-context"><Card><SectionHeading title="Active context" /><div className="context-row"><span>📚</span><div><strong>All connected sources</strong><small>12 sources · 7 channels</small></div><CheckCircle2 size={17} /></div><div className="context-row"><span>🕒</span><div><strong>Last 7 days</strong><small>1,249 indexed items</small></div><ChevronRight size={17} /></div><button className="full-row-button" onClick={() => notify("AI context controls opened")}><Settings2 size={17} /> Adjust context</button></Card><Card><SectionHeading title="Recent research" /><button className="research-link" onClick={() => setPrompt("Continue my AI agent research")}><span>🤖</span><span><strong>AI agents for enterprise</strong><small>Yesterday · 14 sources</small></span></button><button className="research-link" onClick={() => setPrompt("Continue my Japan travel research")}><span>✈️</span><span><strong>Japan autumn itinerary</strong><small>12 Aug · 8 sources</small></span></button></Card></aside></div>;
}

function SavedPage({ notify }: { notify: (message: string) => void }) {
  const [query, setQuery] = useState(""); const [favorites, setFavorites] = useState<number[]>([0]);
  const filtered = useMemo(() => savedItems.filter((item) => `${item.title} ${item.source} ${item.category}`.toLowerCase().includes(query.toLowerCase())), [query]);
  return <div className="stack"><Card className="filter-bar"><label><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search saved items..." /></label><button onClick={() => notify("Saved item filters opened")}><Filter size={17} /> Filters</button><button onClick={() => notify("Sorted by newest first")}><ChevronDown size={17} /> Newest</button></Card><div className="category-pills">{["All", "Business", "Travel", "Food", "Technology", "Wellness"].map((name, index) => <button className={index === 0 ? "is-active" : ""} key={name} onClick={() => setQuery(index === 0 ? "" : name)}>{name}</button>)}</div><div className="saved-grid">{filtered.map((item, index) => <Card className="saved-card" key={item.title}><div className="saved-visual"><span>{item.icon}</span><Badge tone="violet">{item.category}</Badge></div><div className="saved-body"><span className="saved-source">{item.source} · {item.age}</span><h3>{item.title}</h3>{item.note && <p>“{item.note}”</p>}<div><button onClick={() => setFavorites((current) => current.includes(index) ? current.filter((id) => id !== index) : [...current, index])}>{favorites.includes(index) ? <Star size={17} fill="currentColor" /> : <Star size={17} />} Favorite</button><button onClick={() => notify("Native sharing is ready for the device integration stage")}><Share2 size={17} /> Share</button><button onClick={() => notify("Original source preview opened")}><ExternalLink size={17} /> Open</button></div></div></Card>)}</div>{filtered.length === 0 && <EmptyState icon="🔎" title="No saved items match" text="Try another keyword or clear the current filter." action={() => setQuery("")} actionLabel="Clear search" />}</div>;
}

function ProfilePage({ notify }: { notify: (message: string) => void }) {
  const { configured, user, profile, updateProfile, signOut } = useAuth();
  const [form, setForm] = useState({
    displayName: profile?.displayName || user?.displayName || "Assistly User",
    location: profile?.location || "",
    language: profile?.language || "English",
    timezone: profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  const displayName = profile?.displayName || user?.displayName || form.displayName;
  const initials = displayName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "A";
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await updateProfile(form);
    notify(result.message);
  };
  const logout = async () => {
    await signOut();
    if (configured) window.location.assign("/login");
    else notify("Demo session reset. Connect Supabase to test persistent logout.");
  };
  return <div className="settings-layout"><Card className="profile-card"><div className="profile-avatar">{initials}<button onClick={() => notify("Photo upload is reserved for the storage integration stage")}>Edit</button></div><h2>{displayName}</h2><p>{user?.email}</p><Badge tone="violet">Personal+ member</Badge><div className="profile-stats"><span><strong>7</strong><small>Channels</small></span><span><strong>12</strong><small>Sources</small></span><span><strong>246</strong><small>Saved</small></span></div><Button variant="secondary" onClick={logout}><LockKeyhole size={16} /> Sign out</Button></Card><Card className="form-card"><SectionHeading title="Personal information" /><form onSubmit={submit}><EditableFormRow label="Full name" value={form.displayName} onChange={(value) => setForm((current) => ({ ...current, displayName: value }))} /><label className="form-row"><span>Email</span><input value={user?.email ?? ""} readOnly aria-readonly="true" /></label><EditableFormRow label="Location" value={form.location} onChange={(value) => setForm((current) => ({ ...current, location: value }))} /><EditableFormRow label="Language" value={form.language} onChange={(value) => setForm((current) => ({ ...current, language: value }))} /><EditableFormRow label="Timezone" value={form.timezone} onChange={(value) => setForm((current) => ({ ...current, timezone: value }))} /><Button type="submit">Save changes</Button></form></Card><Card className="form-card"><SectionHeading title="Your interests" /><div className="interest-cloud">{["💻 Technology", "💼 Business", "✈️ Travel", "₿ Crypto", "🏍️ Motorcycle", "🎨 Art & Design"].map((item) => <button key={item} className="is-selected" onClick={() => notify(`${item.slice(2)} preference updated`)}>{item}<CheckCircle2 size={15} /></button>)}<Link href="/onboarding"><Plus size={15} /> Edit interests</Link></div></Card></div>;
}

function SourcesPage({ notify, openModal }: { notify: (message: string) => void; openModal: (modal: ModalName) => void }) {
  return <div className="stack"><div className="page-actions"><p className="muted-copy">Connect only supported accounts and permitted public sources.</p><Button onClick={() => openModal("add-source")}><Plus size={17} /> Add Custom Source</Button></div><div className="source-grid">{sources.map((source) => <Card className="source-card" key={source.name}><span className="platform-logo" style={{ "--platform-color": source.color } as React.CSSProperties}>{source.icon}</span><div><h3>{source.name}</h3><p>{source.account}</p><span className={source.status === "Connected" ? "status-connected" : "status-available"}><i />{source.status}</span></div><div className="source-actions"><small>Last sync<br /><strong>{source.sync}</strong></small><Button variant="secondary" onClick={() => notify(source.status === "Connected" ? `${source.name} settings opened` : `${source.name} connection flow opened`)}>{source.status === "Connected" ? "Configure" : "Connect"}</Button></div></Card>)}</div><Card className="permissions-card"><ShieldCheck size={25} /><div><h3>Your accounts remain yours.</h3><p>Assistly uses OAuth and least-privilege access. It never stores social passwords, and each connection can be revoked.</p></div><button onClick={() => notify("Source permission overview opened")}>Review permissions <ArrowRight size={16} /></button></Card></div>;
}

function ReportsPage({ notify }: { notify: (message: string) => void }) {
  const reportCards = [["☀️", "Daily Digest", "Every day · 8:00 AM", "Next: Tomorrow"], ["📊", "Weekly Intelligence", "Monday · 7:30 AM", "Next: 17 Aug"], ["📈", "Trend Report", "Friday · 5:00 PM", "Next: 21 Aug"], ["💼", "Business Briefing", "Weekdays · 8:15 AM", "Next: Tomorrow"]];
  return <div className="stack"><Card className="report-hero"><div><Badge tone="green">Ready now</Badge><h2>Your Sunday intelligence brief</h2><p>24 important items, 5 rising trends and 3 follow-ups across your selected modules.</p><div><Button onClick={() => notify("Sample digest opened")}><Eye size={17} /> View report</Button><Button variant="secondary" onClick={() => notify("Sample report marked as saved")}><Bookmark size={17} /> Save</Button></div></div><div className="report-graphic"><span>118</span><small>updates analyzed</small><i /></div></Card><div className="report-grid">{reportCards.map(([icon, title, schedule, next]) => <Card className="report-card" key={title}><span>{icon}</span><div><h3>{title}</h3><p>{schedule}</p><small>{next}</small></div><button onClick={() => notify(`${title} schedule opened`)}><Settings2 size={18} /></button></Card>)}</div><Card><SectionHeading title="Recent reports" action={<button onClick={() => notify("Report filters opened")}><Filter size={15} /> Filter</button>} /><div className="simple-list">{["Daily Digest · 15 August", "Technology Channel · Weekly", "Business Intelligence · 11 August"].map((item) => <button onClick={() => notify(`${item} opened`)} key={item}><FileText size={19} /><span><strong>{item}</strong><small>PDF-ready summary · Sample data</small></span><ChevronRight size={18} /></button>)}</div></Card></div>;
}

function AutomationsPage({ notify }: { notify: (message: string) => void }) {
  const [rules, setRules] = useState([true, true, false]); const data = [["₿", "Major Bitcoin news", "Notify when 5+ trusted sources report a material event"], ["✉️", "Important client email", "Flag mail from 8 priority contacts"], ["✈️", "Japan travel trend spike", "Alert when trend score increases by 25%"]];
  return <div className="stack"><div className="page-actions"><p className="muted-copy">Rules are UI-only in Stage 1; alert execution arrives in Stage 7.</p><Button onClick={() => notify("Automation builder opened in Stage 1 demonstration mode")}><Plus size={17} /> New Automation</Button></div><div className="automation-grid">{data.map(([icon, title, text], index) => <Card className="automation-card" key={title}><span>{icon}</span><div><Badge tone={rules[index] ? "green" : "amber"}>{rules[index] ? "Active" : "Paused"}</Badge><h3>{title}</h3><p>{text}</p><small><Bell size={14} /> Dashboard + push ready</small></div><Toggle label={`Toggle ${title}`} checked={rules[index]} onChange={() => setRules((current) => current.map((value, i) => i === index ? !value : value))} /></Card>)}</div><Card className="empty-automation"><WandSparkles size={25} /><div><h3>Describe what you want Assistly to watch.</h3><p>“Tell me when Sony announces a new video camera.”</p></div><button onClick={() => notify("Natural-language automation draft created")}>Try an example <ArrowRight size={16} /></button></Card></div>;
}

function ModulesPage({ notify }: { notify: (message: string) => void }) {
  const [installed, setInstalled] = useState(modules.map((module) => module[4] === "Installed"));
  return <div className="stack"><Card className="module-hero"><div><span className="eyebrow">Pay less · Get more</span><h2>Your information OS, built around you.</h2><p>Add specialized intelligence modules now. Pricing remains database-driven in the future billing engine.</p></div><div><strong>3</strong><span>installed<br />modules</span></div></Card><div className="page-actions"><div className="segmented"><button className="is-active">For You</button><button onClick={() => notify("Popular modules selected")}>Popular</button><button onClick={() => notify("All modules selected")}>All Modules</button><button onClick={() => notify("Installed modules selected")}>My Modules</button></div><button className="filter-button" onClick={() => notify("Module filters opened")}><Filter size={17} /> Filter</button></div><div className="module-grid">{modules.map(([icon, title, text, price, badge], index) => <Card className="module-card" key={title}><div className="module-card-head"><span>{icon}</span>{badge && badge !== "Installed" && <Badge tone="violet">{badge}</Badge>}</div><h3>{title}</h3><p>{text}</p><div className="module-price"><span><strong>{price}</strong><small>/ month</small></span><Button variant={installed[index] ? "secondary" : "primary"} onClick={() => { setInstalled((items) => items.map((value, i) => i === index ? !value : value)); notify(installed[index] ? `${title} removed from selection` : `${title} added in mock mode`); }}>{installed[index] ? <><CheckCircle2 size={16} /> Installed</> : <><Plus size={16} /> Add</>}</Button></div></Card>)}</div></div>;
}

function BillingPage({ notify }: { notify: (message: string) => void }) {
  return <div className="billing-grid"><Card className="current-plan"><span className="eyebrow">Current plan</span><div className="plan-title"><span><Zap size={25} /></span><div><h2>Personal+</h2><p>Billed monthly</p></div><strong>$14.99<small>/month</small></strong></div><div className="billing-details"><span><small>Next renewal</small><strong>16 September 2026</strong></span><span><small>Installed modules</small><strong>7 of 10 included</strong></span><span><small>Payment method</small><strong>•••• 4242</strong></span></div><Button onClick={() => notify("Plan comparison opened")}>Compare plans</Button></Card><Card className="usage-card"><SectionHeading title="AI usage" action={<Badge tone="green">On track</Badge>} /><div className="usage-ring"><span><strong>62%</strong><small>used</small></span></div><p>3,720 of 6,000 monthly AI credits</p><small>Resets in 18 days. Credit amounts are sample UI data for Stage 1.</small><Button variant="secondary" onClick={() => notify("AI usage details opened")}>View usage</Button></Card><Card className="bundle-card"><span>✨</span><div><Badge tone="violet">Recommended</Badge><h3>You’re already on the best-value plan.</h3><p>Your 7 modules would cost $16.92 separately. Personal+ saves you $1.93 monthly and includes room for 3 more.</p></div><button onClick={() => notify("Bundle breakdown opened")}>See the maths <ArrowRight size={16} /></button></Card><Card className="invoice-card"><SectionHeading title="Invoice history" /><div className="simple-list">{["16 Jul 2026 · $14.99", "16 Jun 2026 · $14.99", "16 May 2026 · $14.99"].map((item) => <button onClick={() => notify(`Invoice ${item.slice(0, 11)} opened`)} key={item}><FileText size={18} /><span><strong>{item}</strong><small>Personal+ · Sample billing record</small></span><ArrowRight size={16} /></button>)}</div></Card></div>;
}

function SettingsPage({ notify }: { notify: (message: string) => void }) {
  const [settings, setSettings] = useState([true, true, false, true, false]); const rows = [["Daily digest", "Receive your brief at 8:00 AM"], ["Priority alerts", "Notify for critical and important items"], ["Product updates", "Occasional Assistly announcements"], ["Reduced motion", "Minimize non-essential animation"], ["Compact density", "Show more information per screen"]];
  return <div className="settings-layout"><Card className="settings-menu">{[[UserRound, "Account"], [Bell, "Notifications"], [Eye, "Appearance"], [LockKeyhole, "Privacy & Security"], [Settings2, "Connected Accounts"]].map(([Icon, label], index) => { const C = Icon as typeof UserRound; return <button className={index === 1 ? "is-active" : ""} key={label as string} onClick={() => notify(`${label} settings selected`)}><C size={18} />{label as string}<ChevronRight size={16} /></button>; })}</Card><Card className="settings-panel"><SectionHeading title="Notifications & appearance" />{rows.map(([title, text], index) => <div className="setting-row" key={title}><div><strong>{title}</strong><p>{text}</p></div><Toggle label={title} checked={settings[index]} onChange={() => setSettings((values) => values.map((value, i) => i === index ? !value : value))} /></div>)}<Button onClick={() => notify("Settings saved")}>Save preferences</Button></Card><Card className="privacy-card"><ShieldCheck size={24} /><div><h3>Privacy controls</h3><p>Export data, revoke connectors or request account deletion from one protected area.</p></div><button onClick={() => notify("Privacy controls opened")}>Manage privacy <ArrowRight size={16} /></button></Card></div>;
}

function HelpPage({ openModal }: { openModal: (modal: ModalName) => void }) {
  return <div className="stack"><Card className="help-hero"><span className="help-icon"><MessageCircleQuestion size={31} /></span><h2>How can we help?</h2><label><Search size={19} /><input placeholder="Search help articles..." /><button onClick={() => openModal("support")}>Search</button></label></Card><div className="help-grid">{[["🚀", "Getting started", "Account, interests and first sources"], ["◫", "Channels & sources", "Organize and control your information"], ["✨", "Using AI Assistant", "Research, summarize and compare"], ["🔐", "Privacy & security", "Permissions, exports and account safety"], ["💳", "Plans & billing", "Modules, credits and subscriptions"], ["📱", "Mobile & PWA", "Install and use Assistly on devices"]].map(([icon, title, text]) => <Card className="help-card" key={title}><span>{icon}</span><div><h3>{title}</h3><p>{text}</p></div><ChevronRight size={18} /></Card>)}</div><Card className="support-card"><div><span className="eyebrow">Still need help?</span><h3>Talk to the Assistly support team.</h3><p>Send a question and keep a copy in your account.</p></div><Button onClick={() => openModal("support")}><Mail size={17} /> Contact support</Button></Card></div>;
}

function EmptyState({ icon, title, text, action, actionLabel }: { icon: string; title: string; text: string; action: () => void; actionLabel: string }) { return <Card className="empty-state"><span>{icon}</span><h3>{title}</h3><p>{text}</p><Button variant="secondary" onClick={action}>{actionLabel}</Button></Card>; }
function EditableFormRow({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) { return <label className="form-row"><span>{label}</span><input value={value} onChange={(event) => onChange(event.target.value)} /></label>; }

function SearchModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { const [query, setQuery] = useState(""); return <Modal title="Search everything" onClose={onClose}><label className="modal-search"><Search size={20} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Email, channels, saved items, people..." /></label><span className="modal-label">{query ? `Results for “${query}”` : "Suggested"}</span><div className="search-results">{["AI agents across 86 sources", "Japan Travel channel", "Saved: Digital economy signals"].filter((item) => !query || item.toLowerCase().includes(query.toLowerCase())).map((item) => <button key={item} onClick={() => { notify(`${item} opened`); onClose(); }}><Search size={17} /><span>{item}</span><ArrowRight size={16} /></button>)}</div><p className="modal-note">Stage 1 searches sample UI data. Universal indexed search arrives in Stage 4.</p></Modal>; }
function NotificationsModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { return <Modal title="Notifications" onClose={onClose}><div className="notification-list">{[["red", "Critical", "Client meeting moved to 2:30 PM", "8 min"], ["green", "Trend alert", "AI Agents increased 42% today", "22 min"], ["violet", "Digest", "Your Sunday brief is ready", "1 hr"]].map(([tone, type, text, age]) => <button key={text} onClick={() => { notify(`${type} notification opened`); onClose(); }}><i className={`dot dot--${tone}`} /><span><small>{type} · {age}</small><strong>{text}</strong></span><ChevronRight size={16} /></button>)}</div><Button variant="secondary" className="full-button" onClick={() => { notify("All notifications marked read"); onClose(); }}>Mark all as read</Button></Modal>; }
function CreateChannelModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); notify("Custom channel saved locally for this Stage 1 preview"); onClose(); }; return <Modal title="Create a custom channel" onClose={onClose}><form className="modal-form" onSubmit={submit}><label>Channel name<input required placeholder="e.g. AV Technology" /></label><label>Topics<input required placeholder="AV-over-IP, control systems, DSP" /></label><label>Alert level<select defaultValue="Important only"><option>Important only</option><option>All updates</option><option>Muted</option></select></label><div><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Create channel</Button></div></form></Modal>; }
function AddSourceModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); notify("Source URL validated in Stage 1 demonstration mode"); onClose(); }; return <Modal title="Add custom source" onClose={onClose}><form className="modal-form" onSubmit={submit}><label>Website, article, RSS or YouTube URL<input required type="url" placeholder="https://example.com/feed" /></label><label>What should Assistly do?<select><option>Follow source</option><option>Save once</option><option>Create a channel</option><option>Receive alerts</option></select></label><p className="modal-note">No live connector is claimed in Stage 1. URL ingestion and capability checks arrive in Stage 5.</p><div><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit">Continue</Button></div></form></Modal>; }
function ItemModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { return <Modal title="Priority update" onClose={onClose}><article className="item-detail"><Badge tone="red">Important</Badge><h3>Client review moved to 2:30 PM</h3><p><strong>Assistly summary</strong><br />The Northstar Studio review has moved by 90 minutes. Your calendar has one open item immediately before the new time.</p><div className="item-meta"><span><Mail size={15} /> Gmail</span><span><Clock3 size={15} /> 8 minutes ago</span></div><div className="modal-actions"><Button variant="secondary" onClick={() => notify("Item saved")}><Bookmark size={16} /> Save</Button><Button onClick={() => { notify("Sample item marked read"); onClose(); }}>Open update</Button></div></article></Modal>; }
function SupportModal({ onClose, notify }: { onClose: () => void; notify: (message: string) => void }) { const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); notify("Support request captured in Stage 1 preview"); onClose(); }; return <Modal title="Contact support" onClose={onClose}><form className="modal-form" onSubmit={submit}><label>Subject<input required placeholder="How can we help?" /></label><label>Message<textarea required rows={5} placeholder="Describe your question..." /></label><div><Button type="button" variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit"><Send size={16} /> Send message</Button></div></form></Modal>; }
