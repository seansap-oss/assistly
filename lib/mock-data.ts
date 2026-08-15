export const priorityItems = [
  { id: 1, icon: "✉️", title: "Client review moved to 2:30 PM", source: "Gmail · Northstar Studio", time: "8 min", tag: "Business", level: "critical" },
  { id: 2, icon: "₿", title: "Bitcoin moves above key market level", source: "Finance channel · 8 sources", time: "24 min", tag: "Crypto", level: "important" },
  { id: 3, icon: "💼", title: "LinkedIn campaign needs attention", source: "LinkedIn Ads · APAC Growth", time: "41 min", tag: "Advertising", level: "important" },
  { id: 4, icon: "📅", title: "Family dinner reminder for tonight", source: "Calendar · Personal", time: "1 hr", tag: "Personal", level: "useful" },
];

export const trends = [
  { icon: "🤖", title: "AI Agents", change: "+42%", sources: 86, category: "Technology", points: [15, 22, 19, 34, 31, 48, 59] },
  { icon: "✈️", title: "Japan Travel", change: "+31%", sources: 57, category: "Travel", points: [18, 17, 25, 28, 35, 36, 49] },
  { icon: "👗", title: "Summer Fashion", change: "+24%", sources: 42, category: "Fashion", points: [12, 22, 20, 31, 29, 40, 43] },
  { icon: "₿", title: "Bitcoin", change: "+21%", sources: 73, category: "Finance", points: [16, 25, 22, 30, 28, 32, 41] },
  { icon: "🚗", title: "Electric Vehicles", change: "+18%", sources: 38, category: "Automobile", points: [11, 15, 18, 17, 25, 27, 34] },
];

export const channels = [
  ["✉️", "Email", "124", "#7357FF"], ["💼", "Business", "14", "#3B82F6"],
  ["₿", "Crypto", "8", "#F59E0B"], ["✈️", "Travel", "11", "#22C55E"],
  ["🧘", "Wellness", "6", "#A78BFA"], ["💻", "Technology", "20", "#4F8CFF"],
  ["🚗", "Automobile", "9", "#F97316"], ["⚽", "Sports", "15", "#34D399"],
  ["❤️", "Social & Events", "12", "#EF5B78"], ["🍜", "Food", "7", "#F59E0B"],
  ["👗", "Fashion", "10", "#EC4899"],
] as const;

export const savedItems = [
  { icon: "🤖", title: "The practical shift from copilots to AI agents", source: "MIT Technology Review", category: "Technology", age: "Today", note: "Share with the engineering team" },
  { icon: "✈️", title: "A quieter guide to Kyoto in autumn", source: "Japan Guide", category: "Travel", age: "Yesterday", note: "Add to Tokyo research" },
  { icon: "📈", title: "India’s digital economy: five signals to watch", source: "Economic Times", category: "Business", age: "12 Aug", note: "" },
  { icon: "🏍️", title: "The new wave of modern retro motorcycles", source: "YouTube", category: "Automobile", age: "10 Aug", note: "Compare three models" },
];

export const sources = [
  { icon: "✉️", name: "Gmail", account: "john@studio.example", status: "Connected", sync: "6 min ago", color: "#EF4444" },
  { icon: "▶️", name: "YouTube", account: "12 followed topics", status: "Connected", sync: "19 min ago", color: "#EF4444" },
  { icon: "◉", name: "RSS & Websites", account: "28 active feeds", status: "Connected", sync: "24 min ago", color: "#F97316" },
  { icon: "in", name: "LinkedIn", account: "Not connected", status: "Available", sync: "—", color: "#3B82F6" },
];

export const modules = [
  ["📰", "News", "Important news, without the noise", "$1.99", "Popular"],
  ["💼", "Business", "Companies, industries and opportunities", "$2.99", "Installed"],
  ["📈", "Finance", "Markets and economic intelligence", "$2.99", ""],
  ["₿", "Crypto", "Digital assets, regulation and trends", "$1.99", "Installed"],
  ["✈️", "Travel", "Destinations, culture and planning", "$2.99", "Popular"],
  ["💻", "Technology", "AI, software and emerging tech", "$1.99", "Installed"],
  ["📱", "Gadgets", "New products, reviews and comparisons", "$1.99", ""],
  ["🏍️", "Motorcycle", "Launches, reviews and retro bikes", "$1.00", ""],
] as const;
