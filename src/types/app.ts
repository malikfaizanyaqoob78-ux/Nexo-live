export type AppScreen =
  | "home"
  | "explore"
  | "realmatch"
  | "rooms"
  | "voice-room"
  | "messages"
  | "chat"
  | "signup"
  | "go-live"
  | "guest-live"
  | "video-call"
  | "profile"
  | "wallet"
  | "coins-store"
  | "vip"
  | "gifts"
  | "agency"
  | "coin-seller"
  | "top-gifter"
  | "withdraw"
  | "settings"
  | "store"
  | "backpack"
  | "admin";

export type HomeTab = "Nearby" | "Popular" | "Featured" | "Explore";
export type RoomTab = "Hot" | "Video" | "Voice";

export type CountryCode = "SA" | "US" | "IN" | "PH" | "CO" | "IR" | "GB";

export interface CountryItem {
  code: CountryCode;
  name: string;
}

export interface PortraitStyle {
  bgFrom: string;
  bgVia: string;
  bgTo: string;
  skin: string;
  hair: string;
  hairStyle: "long" | "bob" | "wavy" | "short" | "hijab" | "curly" | "braid";
  outfit: string;
  accent: string;
  lips: string;
  glasses?: boolean;
  beard?: boolean;
  initials: string;
  gender: "female" | "male" | "other";
}

// Firestore collection: users
export interface UserProfile {
  uid: string;
  userId?: string;
  name: string;
  nexoId: string;
  email: string;
  photo?: string;
  deviceId?: string;
  gender: "He/Him" | "She/Her" | "They/Them";
  age: number;
  country: string;
  countryCode: CountryCode;
  level: number;
  vipTier: number;
  coins: number;
  beans: number; // creator diamonds/earnings withdrawable
  playsToday?: number;
  viewsToday?: number;
  followers: number;
  following: number;
  visitors: number;
  bio: string;
  avatarUrl?: string;
  portrait: PortraitStyle;
  completedSignup: boolean;
  isHost?: boolean;
  agencyId?: string;
  ownedItemIds?: string[];
  equippedEntryId?: string;
  equippedFrameId?: string;
  equippedBubbleId?: string;
}

// Firestore collection: hosts
export interface HostItem {
  id: string;
  name: string;
  age: number;
  country: string;
  countryCode: CountryCode;
  level: number;
  viewers: number;
  roomType: "Video Room" | "Audio Room";
  roomTitle: string;
  subtitle: string;
  category: HomeTab;
  channelName: string;
  isOnline: boolean;
  isTrending?: boolean;
  likes: number;
  tags: string[];
  portrait: PortraitStyle;
  avatarUrl?: string;
  totalGiftsReceived: number;
  agencyName?: string;
  seatCount?: RoomSeatCount;
  ownerUid?: string;
}

// Firestore collection: agencies
export interface AgencyItem {
  id: string;
  name: string;
  ownerName: string;
  countryCode: CountryCode;
  country: string;
  hostCount: number;
  monthlyDiamonds: number;
  commissionRate: number;
  verified: boolean;
  joinCode: string;
  portrait: PortraitStyle;
}

// Firestore collection: coin_sellers
export interface CoinSellerItem {
  id: string;
  name: string;
  region: string;
  countryCode: CountryCode;
  ratePer1000: string;
  minCoins: number;
  responseTime: string;
  verified: boolean;
  rating: number;
  whatsapp: string;
  stock: string;
  portrait: PortraitStyle;
}

// Firestore collection: gifts
export interface GiftItem {
  id: string;
  name: string;
  coinPrice: number; // canonical Firestore coin price
  price: number; // alias kept synced with coinPrice
  beansValue: number; // earnings to host
  category: string;
  artworkKey?: string;
  emoji: string;
  accentColor: string;
  imageUrl?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  active: boolean;
}

export type RoomLanguage = "English" | "Urdu" | "Saraiki" | "Arabic";
export type RoomSeatCount = 4 | 6 | 8 | 16;

export interface RoomSeat {
  seatNumber: number; // 0 = Host seat, 99 = VIP seat, 1..16 = guest seats
  userId?: string;
  userName: string;
  isOccupied: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
  camOff?: boolean;
  isVip?: boolean;
  frameId?: string;
  portrait?: PortraitStyle;
  avatarUrl?: string;
}

export interface GuestRequest {
  id: string;
  userId: string;
  userName: string;
  wantsVideo: boolean;
  preferredSeat?: number;
  portrait?: PortraitStyle;
  avatarUrl?: string;
  timestamp: number;
}

export interface RoomChatMessage {
  id: string;
  sender: string;
  text: string;
  isSystem?: boolean;
  isGift?: boolean;
  bubbleId?: string;
}

export interface ConversationThread {
  id: string;
  participantName: string;
  isOfficial?: boolean;
  isOnline: boolean;
  lastMessage: string;
  timeLabel: string;
  unreadCount: number;
  countryCode: CountryCode;
  portrait: PortraitStyle;
  messages: ChatMessage[];
}

export interface ChatMessage {
  id: string;
  from: "them" | "me";
  text: string;
  time: string;
  isGift?: boolean;
  giftEmoji?: string;
  giftName?: string;
}

export interface CoinPackage {
  id: string;
  coins: number;
  bonus: number;
  priceUsd: string;
  popular?: boolean;
}

export interface VipTier {
  level: number;
  name: string;
  monthlyCoins: number;
  colorFrom: string;
  colorTo: string;
  perks: string[];
}

export interface WalletTransaction {
  id: string;
  type: "recharge" | "gift_sent" | "gift_received" | "withdraw";
  title: string;
  amountLabel: string;
  date: string;
  status: "Completed" | "Pending" | "Rejected";
  userId?: string;
}

export interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  active: boolean;
}

export interface ReportItem {
  id: string;
  reporterName: string;
  targetName: string;
  reason: string;
  date: string;
  status: "Open" | "Resolved" | "Dismissed";
}

export interface TopGifterItem {
  rank: number;
  name: string;
  countryCode: CountryCode;
  level: number;
  vipTier: number;
  totalCoins: number;
  timeframe: "Daily" | "Weekly" | "Monthly";
  portrait: PortraitStyle;
}

export interface GiftBurst {
  id: number;
  senderName: string;
  recipientName: string;
  gift: GiftItem;
  pkSide?: "pink" | "blue";
}

export type StoreCategory = "entry" | "frame" | "bubble" | "vip" | "guardian";

export interface StoreItem {
  id: string;
  name: string;
  category: StoreCategory;
  price: number; // coins
  durationDays: number;
  icon: string;
  description: string;
  gradientFrom: string;
  gradientTo: string;
  accentColor: string;
  badgeText?: string;
}
