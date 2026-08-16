"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getPlan, moduleCatalog, recommendBundle, type PlanId } from "@/lib/billing/catalog";

export type MockBillingEvent = { id: string; label: string; detail: string; createdAt: string };

type BillingState = {
  currentPlanId: PlanId;
  installedModuleIds: string[];
  disabledModuleIds: string[];
  aiCreditsUsed: number;
  purchasedAiCredits: number;
  history: MockBillingEvent[];
};

type BillingContextValue = BillingState & {
  mode: "mock";
  currentPlan: ReturnType<typeof getPlan>;
  aiAllowance: number;
  aiPercent: number;
  bundle: ReturnType<typeof recommendBundle>;
  confirmModuleSelection: (moduleId: string) => string;
  removeModule: (moduleId: string) => string;
  toggleModule: (moduleId: string) => string;
  confirmPlanSelection: (planId: PlanId) => string;
  cancelPlanPreview: () => string;
  addDemoAiUsage: () => string;
};

const STORAGE_KEY = "assistly-stage-3-billing-preview";
const initialState: BillingState = {
  currentPlanId: "personal_plus",
  installedModuleIds: ["business", "crypto", "technology", "news", "travel", "finance", "health_wellness"],
  disabledModuleIds: [],
  aiCreditsUsed: 3720,
  purchasedAiCredits: 0,
  history: [],
};

const BillingContext = createContext<BillingContextValue | null>(null);

export function BillingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BillingState>(initialState);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) setState({ ...initialState, ...(JSON.parse(saved) as Partial<BillingState>) });
      } catch {
        sessionStorage.removeItem(STORAGE_KEY);
      }
      setStorageReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (storageReady) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, storageReady]);

  const addEvent = (label: string, detail: string): MockBillingEvent => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    label,
    detail,
    createdAt: new Intl.DateTimeFormat("en", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date()),
  });

  const value = useMemo<BillingContextValue>(() => {
    const currentPlan = getPlan(state.currentPlanId);
    const aiAllowance = currentPlan.aiCredits + state.purchasedAiCredits;
    return {
      ...state,
      mode: "mock",
      currentPlan,
      aiAllowance,
      aiPercent: Math.min(100, Math.round((state.aiCreditsUsed / Math.max(1, aiAllowance)) * 100)),
      bundle: recommendBundle(state.installedModuleIds),
      confirmModuleSelection: (moduleId) => {
        const selectedModule = moduleCatalog.find((item) => item.id === moduleId);
        if (!selectedModule) return "Module not found.";
        setState((current) => current.installedModuleIds.includes(moduleId) ? current : {
          ...current,
          installedModuleIds: [...current.installedModuleIds, moduleId],
          disabledModuleIds: current.disabledModuleIds.filter((id) => id !== moduleId),
          history: [addEvent("Mock module selection", `${selectedModule.name} added for preview — no charge made.`), ...current.history].slice(0, 8),
        });
        return `${selectedModule.name} added in mock checkout. No charge was made.`;
      },
      removeModule: (moduleId) => {
        const selectedModule = moduleCatalog.find((item) => item.id === moduleId);
        setState((current) => ({
          ...current,
          installedModuleIds: current.installedModuleIds.filter((id) => id !== moduleId),
          disabledModuleIds: current.disabledModuleIds.filter((id) => id !== moduleId),
          history: [addEvent("Mock module removal", `${selectedModule?.name ?? moduleId} removed from preview.`), ...current.history].slice(0, 8),
        }));
        return `${selectedModule?.name ?? "Module"} removed from this preview.`;
      },
      toggleModule: (moduleId) => {
        const selectedModule = moduleCatalog.find((item) => item.id === moduleId);
        const disabled = state.disabledModuleIds.includes(moduleId);
        setState((current) => ({
          ...current,
          disabledModuleIds: disabled ? current.disabledModuleIds.filter((id) => id !== moduleId) : [...current.disabledModuleIds, moduleId],
        }));
        return `${selectedModule?.name ?? "Module"} ${disabled ? "enabled" : "disabled"}.`;
      },
      confirmPlanSelection: (planId) => {
        const plan = getPlan(planId);
        setState((current) => ({
          ...current,
          currentPlanId: planId,
          history: [addEvent("Mock plan selection", `${plan.name} selected for preview — no subscription created.`), ...current.history].slice(0, 8),
        }));
        return `${plan.name} selected in mock checkout. No subscription or charge was created.`;
      },
      cancelPlanPreview: () => {
        setState((current) => ({ ...current, currentPlanId: "free", history: [addEvent("Mock plan cancellation", "Plan preview returned to Free."), ...current.history].slice(0, 8) }));
        return "Plan preview returned to Free. No external subscription was changed.";
      },
      addDemoAiUsage: () => {
        setState((current) => ({ ...current, aiCreditsUsed: Math.min(getPlan(current.currentPlanId).aiCredits + current.purchasedAiCredits, current.aiCreditsUsed + 25) }));
        return "25 sample AI credits recorded in this browser preview.";
      },
    };
  }, [state]);

  return <BillingContext.Provider value={value}>{children}</BillingContext.Provider>;
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (!context) throw new Error("useBilling must be used inside BillingProvider");
  return context;
}
