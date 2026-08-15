"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { AssistlyLogo } from "@/components/brand";
import { Button, Toggle } from "@/components/ui";
import { useAuth } from "@/components/auth-provider";
import type { OnboardingData } from "@/lib/auth/types";

type AuthPath = "/login" | "/register" | "/forgot-password";

const interestOptions = [
  ["technology", "💻", "Technology"],
  ["business", "💼", "Business"],
  ["finance", "📈", "Finance"],
  ["crypto", "₿", "Crypto"],
  ["travel", "✈️", "Travel"],
  ["health", "💚", "Health & Wellness"],
  ["food", "🍽️", "Food"],
  ["automobile", "🚗", "Automobile"],
] as const;

const moduleOptions = [
  ["news", "📰", "News"],
  ["business", "📊", "Business"],
  ["travel", "🌄", "Travel"],
  ["technology", "💻", "Technology"],
  ["health", "💚", "Health"],
  ["learning", "🎓", "Learning"],
] as const;

const sourceOptions = [
  ["email", "✉️", "Email", "Start with inbox summaries"],
  ["rss", "◉", "RSS & websites", "Follow permitted public sources"],
  ["url", "🔗", "A saved URL", "Add your first link later"],
] as const;

export function AccountLoading() {
  return (
    <main className="account-loading" aria-live="polite">
      <span className="loading-orb"><Sparkles size={24} /></span>
      <strong>Preparing your Assistly workspace…</strong>
    </main>
  );
}

export function AuthScreen({ path = "/login" }: { path?: AuthPath }) {
  const { configured, signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  const isRegister = path === "/register";
  const isRecovery = path === "/forgot-password";

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    const result = isRegister
      ? await signUp(name.trim(), email.trim(), password)
      : isRecovery
        ? await resetPassword(email.trim())
        : await signIn(email.trim(), password);
    setBusy(false);
    setFeedback({ tone: result.ok ? "success" : "error", text: result.message });
    if (!result.ok || result.needsEmailConfirmation || isRecovery) return;
    window.location.assign(isRegister ? "/onboarding" : "/");
  };

  const google = async () => {
    setBusy(true);
    const result = await signInWithGoogle();
    setBusy(false);
    setFeedback({ tone: result.ok ? "success" : "error", text: result.message });
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link href="/" className="auth-brand"><AssistlyLogo /></Link>
        <div className="auth-story-copy">
          <span className="auth-kicker"><Sparkles size={14} /> Your personal AI information OS</span>
          <h1>All your world.<br /><em>One intelligent dashboard.</em></h1>
          <p>Connect what matters, organize every signal and get a daily view designed around you.</p>
          <div className="auth-benefits">
            <span><ShieldCheck size={19} /><b>Private by design</b><small>Per-user access policies and revocable sessions</small></span>
            <span><Sparkles size={19} /><b>Personal from day one</b><small>Interests, modules and digest preferences</small></span>
            <span><Clock3 size={19} /><b>Your brief, your time</b><small>Choose when and how Assistly reaches you</small></span>
          </div>
        </div>
        <small className="auth-stage-label">Stage 2 · Accounts & personalization</small>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-mobile-logo"><AssistlyLogo /></span>
            <span className="auth-icon">{isRegister ? <UserRound size={21} /> : isRecovery ? <Mail size={21} /> : <LockKeyhole size={21} />}</span>
            <h2>{isRegister ? "Create your Assistly account" : isRecovery ? "Reset your password" : "Welcome back"}</h2>
            <p>{isRegister ? "A few details, then we’ll personalize your dashboard." : isRecovery ? "We’ll send a secure recovery link to your email." : "Sign in to continue to your information OS."}</p>
          </div>

          {!isRecovery && (
            <button className="oauth-button" type="button" onClick={google} disabled={busy}>
              <span className="google-mark">G</span> Continue with Google
            </button>
          )}
          {!isRecovery && <div className="auth-divider"><span>or continue with email</span></div>}

          <form className="auth-form" onSubmit={submit}>
            {isRegister && <label>Full name<div><UserRound size={17} /><input required minLength={2} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="John Smith" /></div></label>}
            <label>Email address<div><Mail size={17} /><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></div></label>
            {!isRecovery && (
              <label>Password<div><LockKeyhole size={17} /><input required minLength={8} type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            )}
            {!isRegister && !isRecovery && <Link className="forgot-link" href="/forgot-password">Forgot password?</Link>}
            {feedback && <p className={`auth-feedback auth-feedback--${feedback.tone}`} role="status">{feedback.tone === "success" ? <CheckCircle2 size={16} /> : <span>!</span>}{feedback.text}</p>}
            <Button className="auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : isRecovery ? "Send recovery link" : "Sign in"}<ArrowRight size={17} /></Button>
          </form>

          <p className="auth-switch">
            {isRegister ? <>Already have an account? <Link href="/login">Sign in</Link></> : isRecovery ? <Link href="/login"><ArrowLeft size={14} /> Back to sign in</Link> : <>New to Assistly? <Link href="/register">Create an account</Link></>}
          </p>
          <div className={`configuration-status ${configured ? "is-live" : "is-demo"}`}>
            <span />
            <p><strong>{configured ? "Live authentication configured" : "Stage 2 demo mode"}</strong>{configured ? "Supabase sessions and database policies are active." : "Forms work as a local preview. No account or email is created until Supabase credentials are added."}</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export function OnboardingFlow() {
  const { configured, user, profile, saveOnboarding } = useAuth();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [data, setData] = useState<OnboardingData>({
    displayName: profile?.displayName || user?.displayName || "",
    interests: ["technology", "business", "travel"],
    starterModules: ["news", "technology", "travel"],
    firstSource: "email",
    digestTime: "08:00",
    digestFrequency: "daily",
    notifyCritical: true,
    notifyImportant: true,
    emailDigest: true,
  });

  const toggleList = (key: "interests" | "starterModules", value: string) => {
    setData((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    }));
  };

  const complete = async () => {
    setBusy(true);
    const result = await saveOnboarding(data);
    setBusy(false);
    setFeedback(result.message);
    if (result.ok) window.setTimeout(() => window.location.assign("/"), 650);
  };

  const canContinue = step !== 0 || data.displayName.trim().length >= 2;
  const headings = [
    ["Welcome to Assistly", "Let’s make your dashboard feel like yours."],
    ["What matters to you?", "Choose at least one interest. You can change these anytime."],
    ["Build your starting dashboard", "Pick modules and the kind of source you want to connect first."],
    ["Set your daily rhythm", "Choose when summaries and priority alerts should reach you."],
    ["Your Assistly is ready", "Review your choices before creating the workspace."],
  ];

  return (
    <main className="onboarding-page">
      <header className="onboarding-topbar"><AssistlyLogo /><span>{configured ? "Secure account setup" : "Stage 2 demo onboarding"}</span></header>
      <section className="onboarding-shell">
        <aside className="onboarding-rail">
          <span className="eyebrow">Personal setup</span>
          <h1>One dashboard.<br />Built around you.</h1>
          <p>Assistly uses your explicit choices to organize the experience. These settings remain editable.</p>
          <ol>{["About you", "Interests", "Modules & source", "Digest & alerts", "Review"].map((label, index) => <li key={label} className={index === step ? "is-active" : index < step ? "is-done" : ""}><span>{index < step ? <Check size={14} /> : index + 1}</span>{label}</li>)}</ol>
          <div className="onboarding-security"><ShieldCheck size={18} /><span><strong>Private by default</strong><small>Per-user data isolation is included in the Stage 2 database migration.</small></span></div>
        </aside>

        <section className="onboarding-card">
          <div className="mobile-progress"><span style={{ width: `${((step + 1) / headings.length) * 100}%` }} /></div>
          <span className="onboarding-step">Step {step + 1} of {headings.length}</span>
          <h2>{headings[step][0]}</h2>
          <p className="onboarding-lead">{headings[step][1]}</p>

          {step === 0 && <div className="onboarding-form"><label>What should Assistly call you?<div><UserRound size={18} /><input autoFocus value={data.displayName} onChange={(event) => setData((current) => ({ ...current, displayName: event.target.value }))} placeholder="Your name" /></div></label><div className="onboarding-preview"><span>{initials(data.displayName)}</span><p><strong>Good morning, {firstName(data.displayName)} ☀️</strong><small>Your personal dashboard will use this name.</small></p></div></div>}

          {step === 1 && <div className="choice-grid interest-choice-grid">{interestOptions.map(([key, icon, label]) => <button key={key} className={data.interests.includes(key) ? "is-selected" : ""} onClick={() => toggleList("interests", key)}><span>{icon}</span><strong>{label}</strong>{data.interests.includes(key) && <CheckCircle2 size={17} />}</button>)}</div>}

          {step === 2 && <div className="onboarding-groups"><div><span className="field-label">Starter modules</span><div className="choice-grid module-choice-grid">{moduleOptions.map(([key, icon, label]) => <button key={key} className={data.starterModules.includes(key) ? "is-selected" : ""} onClick={() => toggleList("starterModules", key)}><span>{icon}</span><strong>{label}</strong>{data.starterModules.includes(key) && <CheckCircle2 size={16} />}</button>)}</div></div><div><span className="field-label">First source preference</span><div className="source-choice-grid">{sourceOptions.map(([key, icon, label, text]) => <button key={key} className={data.firstSource === key ? "is-selected" : ""} onClick={() => setData((current) => ({ ...current, firstSource: key }))}><span>{icon}</span><p><strong>{label}</strong><small>{text}</small></p>{data.firstSource === key && <CheckCircle2 size={16} />}</button>)}</div></div></div>}

          {step === 3 && <div className="preference-panel"><div className="digest-controls"><label>Digest time<input type="time" value={data.digestTime} onChange={(event) => setData((current) => ({ ...current, digestTime: event.target.value }))} /></label><label>Frequency<select value={data.digestFrequency} onChange={(event) => setData((current) => ({ ...current, digestFrequency: event.target.value as OnboardingData["digestFrequency"] }))}><option value="daily">Every day</option><option value="weekdays">Weekdays</option><option value="weekly">Weekly</option></select></label></div><PreferenceToggle title="Critical alerts" text="Immediate notification for urgent signals" checked={data.notifyCritical} onChange={() => setData((current) => ({ ...current, notifyCritical: !current.notifyCritical }))} /><PreferenceToggle title="Important alerts" text="Notify when a priority item needs attention" checked={data.notifyImportant} onChange={() => setData((current) => ({ ...current, notifyImportant: !current.notifyImportant }))} /><PreferenceToggle title="Email digest" text="Deliver your scheduled brief by email" checked={data.emailDigest} onChange={() => setData((current) => ({ ...current, emailDigest: !current.emailDigest }))} /></div>}

          {step === 4 && <div className="onboarding-review"><ReviewRow icon="👤" label="Dashboard name" value={data.displayName} edit={() => setStep(0)} /><ReviewRow icon="✨" label="Interests" value={`${data.interests.length} selected`} edit={() => setStep(1)} /><ReviewRow icon="◫" label="Starter modules" value={`${data.starterModules.length} selected · ${data.firstSource} first`} edit={() => setStep(2)} /><ReviewRow icon="☀️" label="Daily rhythm" value={`${data.digestFrequency} at ${data.digestTime}`} edit={() => setStep(3)} /><p className="review-note"><ShieldCheck size={17} /> Live accounts store these choices in rows protected by per-user database policies. Demo choices remain in this browser session only.</p>{feedback && <p className="auth-feedback auth-feedback--success"><CheckCircle2 size={16} />{feedback}</p>}</div>}

          <footer className="onboarding-actions">
            <Button variant="ghost" disabled={step === 0 || busy} onClick={() => setStep((current) => current - 1)}><ArrowLeft size={17} /> Back</Button>
            {step < headings.length - 1 ? <Button disabled={!canContinue} onClick={() => setStep((current) => current + 1)}>Continue <ArrowRight size={17} /></Button> : <Button disabled={busy} onClick={complete}>{busy ? "Saving…" : "Enter my dashboard"}<Sparkles size={17} /></Button>}
          </footer>
        </section>
      </section>
    </main>
  );
}

function PreferenceToggle({ title, text, checked, onChange }: { title: string; text: string; checked: boolean; onChange: () => void }) {
  return <div className="preference-toggle"><span><strong>{title}</strong><small>{text}</small></span><Toggle label={title} checked={checked} onChange={onChange} /></div>;
}

function ReviewRow({ icon, label, value, edit }: { icon: string; label: string; value: string; edit: () => void }) {
  return <div className="review-row"><span>{icon}</span><p><small>{label}</small><strong>{value}</strong></p><button onClick={edit}>Edit</button></div>;
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

function initials(name: string) {
  return name.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "A";
}
