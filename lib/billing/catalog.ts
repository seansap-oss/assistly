export type PlanId = "free" | "basic" | "personal_plus" | "all_access";

export type AssistlyPlan = {
  id: PlanId;
  name: string;
  priceCents: number;
  moduleLimit: number | null;
  aiCredits: number;
  description: string;
  features: string[];
  recommended?: boolean;
};

export type AssistlyModule = {
  id: string;
  name: string;
  icon: string;
  category: string;
  description: string;
  priceCents: number;
  popular?: boolean;
};

export const plans: AssistlyPlan[] = [
  { id: "free", name: "Free", priceCents: 0, moduleLimit: 0, aiCredits: 250, description: "A simple daily starting point.", features: ["3 core channels", "Limited daily digest", "250 AI credits", "Standard sources"] },
  { id: "basic", name: "Basic", priceCents: 599, moduleLimit: 3, aiCredits: 2000, description: "Core intelligence for everyday use.", features: ["3 modules included", "Full daily digest", "2,000 AI credits", "Email support"] },
  { id: "personal_plus", name: "Personal+", priceCents: 1499, moduleLimit: 10, aiCredits: 6000, description: "Advanced intelligence built around you.", features: ["10 modules included", "Advanced AI research", "Custom channels", "Alerts, automations and reports"], recommended: true },
  { id: "all_access", name: "All Access", priceCents: 3999, moduleLimit: null, aiCredits: 20000, description: "Every Assistly module and premium tool.", features: ["All modules included", "20,000 AI credits", "Advanced reports and automations", "Premium support"] },
];

export const moduleCatalog: AssistlyModule[] = [
  { id: "news", name: "News", icon: "📰", category: "Media", description: "World, local and breaking news without the noise.", priceCents: 199, popular: true },
  { id: "business", name: "Business", icon: "💼", category: "Markets", description: "Companies, industries and opportunities.", priceCents: 299, popular: true },
  { id: "finance", name: "Finance", icon: "📈", category: "Markets", description: "Stocks, forex, banking and economic signals.", priceCents: 299, popular: true },
  { id: "crypto", name: "Crypto", icon: "₿", category: "Markets", description: "Coins, DeFi, regulation and blockchain.", priceCents: 199, popular: true },
  { id: "travel", name: "Travel", icon: "✈️", category: "Lifestyle", description: "Destinations, culture, deals and guides.", priceCents: 299, popular: true },
  { id: "language", name: "Language", icon: "🈳", category: "Learning", description: "Learn phrases, culture and practical usage.", priceCents: 199 },
  { id: "health_wellness", name: "Health & Wellness", icon: "💚", category: "Wellness", description: "Diet, yoga, fitness and wellness news.", priceCents: 299, popular: true },
  { id: "social_events", name: "Social & Events", icon: "💃", category: "Lifestyle", description: "Events, meetups, communities and activities.", priceCents: 199 },
  { id: "fashion", name: "Fashion", icon: "👗", category: "Lifestyle", description: "Trends, designers, releases and looks.", priceCents: 199 },
  { id: "food", name: "Food", icon: "🍜", category: "Lifestyle", description: "Recipes, restaurants and food trends.", priceCents: 199 },
  { id: "technology", name: "Technology", icon: "💻", category: "Technology", description: "AI, software and emerging technology.", priceCents: 199, popular: true },
  { id: "gadgets", name: "Gadgets", icon: "📱", category: "Technology", description: "Phones, cameras, accessories and reviews.", priceCents: 199 },
  { id: "automobile", name: "Automobile", icon: "🚗", category: "Mobility", description: "Cars, bikes, scooters and electric vehicles.", priceCents: 299 },
  { id: "motorcycle", name: "Motorcycle", icon: "🏍️", category: "Mobility", description: "Retro, sport, electric and touring bikes.", priceCents: 100 },
  { id: "classic_cars", name: "Classic Cars", icon: "🏎️", category: "Mobility", description: "Vintage cars, auctions and restoration.", priceCents: 199 },
  { id: "sports", name: "Sports", icon: "⚽", category: "Sports", description: "Leagues, teams, players and results.", priceCents: 199 },
  { id: "entertainment", name: "Entertainment", icon: "🎬", category: "Media", description: "Movies, television, celebrities and releases.", priceCents: 199 },
  { id: "gaming", name: "Gaming", icon: "🎮", category: "Technology", description: "Games, hardware, esports and releases.", priceCents: 199 },
  { id: "music", name: "Music", icon: "🎵", category: "Media", description: "Artists, albums, concerts and charts.", priceCents: 199 },
  { id: "learning", name: "Learning", icon: "🛩️", category: "Learning", description: "Courses, books and practical education.", priceCents: 199 },
  { id: "advertising", name: "Advertising", icon: "🎯", category: "Business", description: "LinkedIn Ads, Google Ads and campaigns.", priceCents: 299 },
  { id: "science", name: "Science", icon: "🔬", category: "Learning", description: "Research, space, climate and discoveries.", priceCents: 199 },
  { id: "home_living", name: "Home & Living", icon: "🏡", category: "Lifestyle", description: "Homes, interiors, gardening and practical living.", priceCents: 199 },
  { id: "careers", name: "Careers", icon: "🧭", category: "Business", description: "Jobs, skills, leadership and workplace signals.", priceCents: 199 },
  { id: "art_design", name: "Art & Design", icon: "🎨", category: "Creative", description: "Art, architecture, design and creators.", priceCents: 199 },
];

export const getPlan = (id: PlanId) => plans.find((plan) => plan.id === id) ?? plans[0];
export const getModule = (id: string) => moduleCatalog.find((module) => module.id === id);
export const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

export function recommendBundle(moduleIds: string[]) {
  const standaloneCents = moduleIds.reduce((sum, id) => sum + (getModule(id)?.priceCents ?? 0), 0);
  const eligible = plans.filter((plan) => plan.moduleLimit === null || plan.moduleLimit >= moduleIds.length);
  const recommended = eligible.reduce((best, plan) => plan.priceCents < best.priceCents ? plan : best, eligible[0] ?? plans[3]);
  const savingsCents = Math.max(0, standaloneCents - recommended.priceCents);
  return { standaloneCents, recommended, savingsCents };
}
