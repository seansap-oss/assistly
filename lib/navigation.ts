import {
  BellRing,
  Bookmark,
  Bot,
  CircleHelp,
  CreditCard,
  FileChartColumn,
  FolderHeart,
  House,
  Layers3,
  RadioTower,
  Settings,
  Sparkles,
  UserRound,
  WandSparkles,
} from "lucide-react";

export const primaryNavigation = [
  { label: "Dashboard", shortLabel: "Home", href: "/", icon: House },
  { label: "Channels", href: "/channels", icon: Layers3 },
  { label: "AI Assistant", shortLabel: "AI", href: "/ai-assistant", icon: Sparkles, featured: true },
  { label: "Saved Items", shortLabel: "Saved", href: "/saved", icon: Bookmark },
  { label: "Profile", href: "/profile", icon: UserRound },
];

export const secondaryNavigation = [
  { label: "My Sources", href: "/sources", icon: RadioTower },
  { label: "Reports", href: "/reports", icon: FileChartColumn },
  { label: "Automations", href: "/automations", icon: WandSparkles },
  { label: "Add Modules", href: "/modules", icon: FolderHeart },
  { label: "Billing & Plans", href: "/billing", icon: CreditCard },
  { label: "Settings", href: "/settings", icon: Settings },
  { label: "Help & Support", href: "/help", icon: CircleHelp },
];

export const routeTitles: Record<string, { title: string; eyebrow: string }> = {
  "/": { title: "Dashboard", eyebrow: "Good Morning, John ☀️ · Sunday, 16 August" },
  "/channels": { title: "My Channels", eyebrow: "Organize what matters" },
  "/ai-assistant": { title: "AI Assistant", eyebrow: "Research across your world" },
  "/saved": { title: "Saved Items", eyebrow: "Your personal knowledge library" },
  "/profile": { title: "Profile", eyebrow: "Your Assistly experience" },
  "/sources": { title: "My Sources", eyebrow: "Connections and permissions" },
  "/reports": { title: "Reports", eyebrow: "Intelligence on your schedule" },
  "/automations": { title: "Automations", eyebrow: "Let Assistly watch for you" },
  "/modules": { title: "Add to Assistly", eyebrow: "Build your information OS" },
  "/billing": { title: "Billing & Plans", eyebrow: "Usage, modules and value" },
  "/settings": { title: "Settings", eyebrow: "Preferences and privacy" },
  "/help": { title: "Help & Support", eyebrow: "We’re here when you need us" },
};

export const validPaths = new Set(Object.keys(routeTitles));

export { BellRing, Bot };
