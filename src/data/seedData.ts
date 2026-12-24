import {
  AgencyItem,
  CoinPackage,
  CoinSellerItem,
  ConversationThread,
  CountryItem,
  GiftItem,
  HostItem,
  ReportItem,
  RoomSeat,
  RoomSeatCount,
  StoreItem,
  TopGifterItem,
  UserProfile,
  VipTier,
  WalletTransaction,
} from "../types/app";

export const COUNTRIES: CountryItem[] = [
  { code: "SA", name: "Saudi Arabia" },
  { code: "US", name: "USA" },
  { code: "IN", name: "India" },
  { code: "PH", name: "Philippines" },
  { code: "CO", name: "Colombia" },
  { code: "IR", name: "Iran" },
];

// Blank neutral profile shell — populated exclusively from Firebase Auth + Firestore on sign-in
export const INITIAL_USER: UserProfile = {
  uid: "",
  userId: "",
  name: "",
  nexoId: "",
  email: "",
  photo: "",
  gender: "They/Them",
  age: 24,
  country: "Global",
  countryCode: "US",
  level: 1,
  vipTier: 0,
  coins: 0,
  beans: 0,
  playsToday: 0,
  viewsToday: 0,
  followers: 0,
  following: 0,
  visitors: 0,
  bio: "",
  completedSignup: false,
  isHost: false,
  portrait: {
    bgFrom: "#8E24AA",
    bgVia: "#5E1694",
    bgTo: "#2B0C5E",
    skin: "#F4CEB6",
    hair: "#3C261A",
    hairStyle: "short",
    outfit: "#1E1A2E",
    accent: "#FF2E93",
    lips: "#D94D63",
    initials: "NX",
    gender: "other",
  },
};

// ZERO fake hosts — populated strictly from real live Firestore documents
export const INITIAL_HOSTS: HostItem[] = [];

// Dynamic empty guest seats helper (4 / 6 / 8 / 16 seats) for real voice room participants
export function makeVoiceSeats(count: RoomSeatCount = 8): RoomSeat[] {
  return Array.from({ length: count }, (_, idx) => ({
    seatNumber: idx + 1,
    userName: "Empty",
    isOccupied: false,
    isMuted: false,
    isSpeaking: false,
  }));
}

export const INITIAL_VOICE_SEATS: RoomSeat[] = makeVoiceSeats(8);

// ZERO demo gifts — populated strictly from live Firestore `gifts` collection (nexo-live-22916)
export const INITIAL_GIFTS: GiftItem[] = [];

// ZERO fake agencies, coin sellers, conversations, avatars, transactions, gifters, or reports
export const INITIAL_AGENCIES: AgencyItem[] = [];
export const INITIAL_COIN_SELLERS: CoinSellerItem[] = [];
export const INITIAL_THREADS: ConversationThread[] = [];
export const ACTIVE_AVATARS: Array<{ name: string; portrait: UserProfile["portrait"] }> = [];
export const INITIAL_TRANSACTIONS: WalletTransaction[] = [];
export const TOP_GIFTERS: TopGifterItem[] = [];
export const INITIAL_REPORTS: ReportItem[] = [];

// Store package pricing definitions (no fake users)
export const COIN_PACKAGES: CoinPackage[] = [
  { id: "pkg_1", coins: 500, bonus: 50, priceUsd: "$4.99" },
  { id: "pkg_2", coins: 1200, bonus: 180, priceUsd: "$9.99", popular: true },
  { id: "pkg_3", coins: 2600, bonus: 420, priceUsd: "$19.99" },
  { id: "pkg_4", coins: 6800, bonus: 1200, priceUsd: "$49.99" },
  { id: "pkg_5", coins: 14500, bonus: 2900, priceUsd: "$99.99" },
  { id: "pkg_6", coins: 32000, bonus: 7500, priceUsd: "$199.99" },
];

export const VIP_TIERS: VipTier[] = [
  {
    level: 1,
    name: "VIP Pearl",
    monthlyCoins: 2000,
    colorFrom: "#A855F7",
    colorTo: "#EC4899",
    perks: ["Pearl avatar frame", "Priority room entry", "Custom chat color"],
  },
  {
    level: 2,
    name: "VIP Rose",
    monthlyCoins: 6000,
    colorFrom: "#EC4899",
    colorTo: "#F43F5E",
    perks: ["Animated entrance banner", "Exclusive Rose gift", "Hide online status"],
  },
  {
    level: 3,
    name: "VIP Royal",
    monthlyCoins: 15000,
    colorFrom: "#7C3AED",
    colorTo: "#FF2E93",
    perks: ["Royal entrance ride", "Anti-kick shield in rooms", "24/7 concierge support"],
  },
  {
    level: 4,
    name: "VIP Diamond",
    monthlyCoins: 35000,
    colorFrom: "#06B6D4",
    colorTo: "#8B5CF6",
    perks: ["Global gift broadcast", "VIP Diamond seat glow", "Bonus 12% coin rebate"],
  },
];

export const INITIAL_BANNERS = [
  {
    id: "banner_main",
    title: "POPULAR EVENTS",
    subtitle: "Join live voice nights & creator events",
    active: true,
  },
];

// Original NEXO Live Store catalog: Entries, Frames, Chat Bubbles, VIP & Guardian Effects (zero fake users)
export const STORE_ITEMS: StoreItem[] = [
  // Entries
  {
    id: "entry_neon_ride",
    name: "Neon Pulse Ride",
    category: "entry",
    price: 350,
    durationDays: 30,
    icon: "⚡",
    description: "Electric magenta streak announces your entrance.",
    gradientFrom: "#FF2E93",
    gradientTo: "#7B2CBF",
    accentColor: "#FF5CA8",
    badgeText: "HOT",
  },
  {
    id: "entry_royal_jet",
    name: "Starlight Jet",
    category: "entry",
    price: 900,
    durationDays: 30,
    icon: "✈️",
    description: "Soar across the top banner with sparkling trails.",
    gradientFrom: "#7C3AED",
    gradientTo: "#06B6D4",
    accentColor: "#67E8F9",
    badgeText: "NEW",
  },
  {
    id: "entry_golden_phoenix",
    name: "Solar Phoenix",
    category: "entry",
    price: 1800,
    durationDays: 30,
    icon: "🔥",
    description: "Grand flame arrival banner across live and party rooms.",
    gradientFrom: "#F59E0B",
    gradientTo: "#EC4899",
    accentColor: "#FCD34D",
    badgeText: "EPIC",
  },
  // Frames
  {
    id: "frame_neon_pink",
    name: "Neon Halo",
    category: "frame",
    price: 200,
    durationDays: 30,
    icon: "💫",
    description: "Glowing pink-violet aura around your avatar everywhere.",
    gradientFrom: "#FF2E93",
    gradientTo: "#A855F7",
    accentColor: "#FF5CA8",
  },
  {
    id: "frame_gold_crown",
    name: "Aurora Crown",
    category: "frame",
    price: 600,
    durationDays: 30,
    icon: "👑",
    description: "Radiant gold-magenta ring for standout hosts & VIPs.",
    gradientFrom: "#FBBF24",
    gradientTo: "#FF2E93",
    accentColor: "#FDE047",
    badgeText: "POPULAR",
  },
  {
    id: "frame_diamond_ice",
    name: "Prism Diamond",
    category: "frame",
    price: 1100,
    durationDays: 30,
    icon: "💎",
    description: "Shimmering cyan-violet prism ring.",
    gradientFrom: "#38BDF8",
    gradientTo: "#C084FC",
    accentColor: "#7DD3FC",
  },
  // Chat Bubbles
  {
    id: "bubble_berry_glow",
    name: "Berry Glow",
    category: "bubble",
    price: 150,
    durationDays: 30,
    icon: "💬",
    description: "Vibrant pink-to-plum gradient chat bubble.",
    gradientFrom: "#EC4899",
    gradientTo: "#7E22CE",
    accentColor: "#F9A8D4",
  },
  {
    id: "bubble_gold_velvet",
    name: "Gold Velvet",
    category: "bubble",
    price: 420,
    durationDays: 30,
    icon: "✨",
    description: "Luxe dark-purple bubble with warm amber trim.",
    gradientFrom: "#4C1D95",
    gradientTo: "#B45309",
    accentColor: "#FCD34D",
    badgeText: "NEW",
  },
  {
    id: "bubble_cyber_sky",
    name: "Sky Pulse",
    category: "bubble",
    price: 550,
    durationDays: 30,
    icon: "🌊",
    description: "Ocean-cyan & magenta translucent message bubble.",
    gradientFrom: "#0284C7",
    gradientTo: "#A21CAF",
    accentColor: "#7DD3FC",
  },
  // VIP Entry Effects
  {
    id: "vip_entry_pearl",
    name: "VIP Pearl Grand",
    category: "vip",
    price: 1500,
    durationDays: 30,
    icon: "🌟",
    description: "Signature VIP entrance ribbon with pearl sparkle glow.",
    gradientFrom: "#A855F7",
    gradientTo: "#EC4899",
    accentColor: "#F5D0FE",
    badgeText: "VIP",
  },
  {
    id: "vip_entry_royal",
    name: "VIP Royal Carpet",
    category: "vip",
    price: 3200,
    durationDays: 30,
    icon: "👑",
    description: "Full-width royal crown fanfare when you join any room.",
    gradientFrom: "#7C3AED",
    gradientTo: "#F59E0B",
    accentColor: "#FDE68A",
    badgeText: "VIP",
  },
  // Guardian Entry Effects
  {
    id: "guardian_silver_shield",
    name: "Silver Guardian",
    category: "guardian",
    price: 2200,
    durationDays: 30,
    icon: "🛡️",
    description: "Protective silver-blue aura banner announcing Guardian arrival.",
    gradientFrom: "#38BDF8",
    gradientTo: "#4338CA",
    accentColor: "#BAE6FD",
    badgeText: "GUARDIAN",
  },
  {
    id: "guardian_solar_angel",
    name: "Solar Guardian",
    category: "guardian",
    price: 4500,
    durationDays: 30,
    icon: "🪽",
    description: "Supreme winged golden-pink Guardian entrance animation.",
    gradientFrom: "#F59E0B",
    gradientTo: "#FF2E93",
    accentColor: "#FEF08A",
    badgeText: "GUARDIAN",
  },
];
