"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { AssistlyProfile, AssistlyUser, AuthResult, OnboardingData } from "@/lib/auth/types";

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  user: AssistlyUser | null;
  profile: AssistlyProfile | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (name: string, email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  resetPassword: (email: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  saveOnboarding: (data: OnboardingData) => Promise<AuthResult>;
  updateProfile: (profile: Partial<AssistlyProfile>) => Promise<AuthResult>;
};

const DEMO_USER: AssistlyUser = {
  id: "assistly-stage-2-demo",
  email: "john@studio.example",
  displayName: "John Smith",
  avatarUrl: null,
};

const DEMO_PROFILE: AssistlyProfile = {
  displayName: "John Smith",
  location: "Imphal, India",
  language: "English",
  timezone: "Asia/Kolkata",
  onboardingComplete: true,
};

const DEMO_SESSION_KEY = "assistly-stage-2-demo-session";

function persistDemoSession(user: AssistlyUser, profile: AssistlyProfile) {
  if (typeof window !== "undefined") sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({ user, profile }));
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapUser(user: User): AssistlyUser {
  return {
    id: user.id,
    email: user.email ?? "",
    displayName:
      user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      user.email?.split("@")[0] ??
      "Assistly User",
    avatarUrl: user.user_metadata?.avatar_url ?? null,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [user, setUser] = useState<AssistlyUser | null>(configured ? null : DEMO_USER);
  const [profile, setProfile] = useState<AssistlyProfile | null>(configured ? null : DEMO_PROFILE);

  useEffect(() => {
    if (!configured) {
      const timer = window.setTimeout(() => {
        try {
          const stored = sessionStorage.getItem(DEMO_SESSION_KEY);
          if (stored) {
            const parsed = JSON.parse(stored) as { user?: AssistlyUser; profile?: AssistlyProfile };
            if (parsed.user && parsed.profile) {
              setUser(parsed.user);
              setProfile(parsed.profile);
            }
          }
        } catch {
          sessionStorage.removeItem(DEMO_SESSION_KEY);
        }
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    let active = true;

    const loadProfile = async (authUser: User | null) => {
      if (!active) return;
      if (!authUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      const mapped = mapUser(authUser);
      setUser(mapped);
      const { data } = await supabase
        .from("profiles")
        .select("display_name, location, language, timezone, onboarding_complete")
        .eq("id", authUser.id)
        .maybeSingle();
      if (!active) return;
      setProfile({
        displayName: data?.display_name ?? mapped.displayName,
        location: data?.location ?? "",
        language: data?.language ?? "English",
        timezone: data?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
        onboardingComplete: data?.onboarding_complete ?? false,
      });
      setLoading(false);
    };

    supabase.auth.getUser().then(({ data }) => loadProfile(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void loadProfile(session?.user ?? null);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [configured]);

  const value = useMemo<AuthContextValue>(() => ({
    configured,
    loading,
    user,
    profile,
    signIn: async (email, password) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const demoUser = { ...DEMO_USER, email, displayName: email.split("@")[0] || "Assistly User" };
        const demoProfile = { ...DEMO_PROFILE, displayName: demoUser.displayName };
        setUser(demoUser);
        setProfile(demoProfile);
        persistDemoSession(demoUser, demoProfile);
        return { ok: true, message: "Stage 2 demo session started. Connect Supabase for production authentication." };
      }
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return error ? { ok: false, message: error.message } : { ok: true, message: "Welcome back to Assistly." };
    },
    signUp: async (name, email, password) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const demoUser = { ...DEMO_USER, email, displayName: name };
        const demoProfile = { ...DEMO_PROFILE, displayName: name, onboardingComplete: false };
        setUser(demoUser);
        setProfile(demoProfile);
        persistDemoSession(demoUser, demoProfile);
        return { ok: true, message: "Demo account created. Complete your onboarding next." };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) return { ok: false, message: error.message };
      if (!data.session) return { ok: true, needsEmailConfirmation: true, message: "Check your email to confirm your Assistly account." };
      return { ok: true, message: "Account created. Let’s personalize Assistly." };
    },
    signInWithGoogle: async () => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return { ok: false, message: "Google sign-in requires Supabase and Google OAuth credentials." };
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/` },
      });
      return error ? { ok: false, message: error.message } : { ok: true, message: "Opening Google sign-in…" };
    },
    resetPassword: async (email) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return { ok: true, message: "Demo mode: no email was sent. Connect Supabase to enable recovery." };
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/profile` });
      return error ? { ok: false, message: error.message } : { ok: true, message: "Password recovery email sent." };
    },
    signOut: async () => {
      const supabase = getSupabaseBrowserClient();
      if (supabase) await supabase.auth.signOut();
      else {
        setUser(DEMO_USER);
        setProfile(DEMO_PROFILE);
        sessionStorage.removeItem(DEMO_SESSION_KEY);
      }
    },
    saveOnboarding: async (data) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const demoUser = { ...(user ?? DEMO_USER), displayName: data.displayName };
        const demoProfile = { ...DEMO_PROFILE, displayName: data.displayName, onboardingComplete: true };
        setUser(demoUser);
        setProfile(demoProfile);
        persistDemoSession(demoUser, demoProfile);
        sessionStorage.setItem("assistly-stage-2-onboarding-preview", JSON.stringify(data));
        return { ok: true, message: "Onboarding choices saved for this Stage 2 demo session." };
      }
      if (!user) return { ok: false, message: "Sign in before saving onboarding." };
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: user.id,
        display_name: data.displayName,
        onboarding_complete: true,
        updated_at: new Date().toISOString(),
      });
      if (profileError) return { ok: false, message: profileError.message };
      const { error: preferenceError } = await supabase.from("user_preferences").upsert({
        user_id: user.id,
        digest_time: data.digestTime,
        digest_frequency: data.digestFrequency,
        notify_critical: data.notifyCritical,
        notify_important: data.notifyImportant,
        email_digest: data.emailDigest,
        first_source_preference: data.firstSource,
        updated_at: new Date().toISOString(),
      });
      if (preferenceError) return { ok: false, message: preferenceError.message };
      await supabase.from("user_interests").delete().eq("user_id", user.id);
      await supabase.from("user_starter_modules").delete().eq("user_id", user.id);
      const interestRows = data.interests.map((interest_key) => ({ user_id: user.id, interest_key }));
      const moduleRows = data.starterModules.map((module_key) => ({ user_id: user.id, module_key }));
      if (interestRows.length) {
        const { error } = await supabase.from("user_interests").insert(interestRows);
        if (error) return { ok: false, message: error.message };
      }
      if (moduleRows.length) {
        const { error } = await supabase.from("user_starter_modules").insert(moduleRows);
        if (error) return { ok: false, message: error.message };
      }
      setProfile((current) => current ? { ...current, displayName: data.displayName, onboardingComplete: true } : null);
      return { ok: true, message: "Your Assistly workspace is ready." };
    },
    updateProfile: async (updates) => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        const nextProfile = { ...(profile ?? DEMO_PROFILE), ...updates };
        const nextUser = { ...(user ?? DEMO_USER), displayName: nextProfile.displayName };
        setProfile(nextProfile);
        setUser(nextUser);
        persistDemoSession(nextUser, nextProfile);
        return { ok: true, message: "Profile updated in Stage 2 demo mode." };
      }
      if (!user) return { ok: false, message: "Sign in to update your profile." };
      const payload = {
        id: user.id,
        display_name: updates.displayName,
        location: updates.location,
        language: updates.language,
        timezone: updates.timezone,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from("profiles").upsert(payload);
      if (!error) setProfile((current) => current ? { ...current, ...updates } : null);
      return error ? { ok: false, message: error.message } : { ok: true, message: "Profile updated." };
    },
  }), [configured, loading, profile, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
