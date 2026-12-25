import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Wallet,
  Coins,
  Crown,
  Gift,
  Building2,
  Store,
  Trophy,
  ArrowDownToLine,
  Camera,
  UserCog,
  Settings,
  Check,
  ShieldCheck,
  Star,
  Copy,
  MessageSquare,
  ShoppingBag,
  Backpack,
  AlertTriangle,
} from "lucide-react";
import { getFrameClass } from "./LiveEffects";
import { TOP_GIFTERS, VIP_TIERS } from "../data/seedData";
import { uploadUserAvatar } from "../services/firebaseService";
import type {
  AgencyItem,
  AppScreen,
  CoinPackage,
  CoinSellerItem,
  GiftItem,
  UserProfile,
  WalletTransaction,
} from "../types/app";
import { CountryFlag, HostPortrait } from "./AvatarArt";

interface ScreensProfileProps {
  screen:
    | "profile"
    | "wallet"
    | "coins-store"
    | "vip"
    | "gifts"
    | "agency"
    | "coin-seller"
    | "top-gifter"
    | "withdraw";
  user: UserProfile;
  gifts: GiftItem[];
  giftsError?: string | null;
  coinPackages: CoinPackage[];
  agencies: AgencyItem[];
  coinSellers: CoinSellerItem[];
  transactions: WalletTransaction[];
  onNavigate: (screen: AppScreen) => void;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onBuyCoins: (coins: number, bonus: number, priceUsd: string) => void;
  onActivateVip: (level: number, cost: number) => void;
  onWithdraw: (beans: number, method: string, account: string) => void;
  onJoinAgency: (agency: AgencyItem) => void;
  onCreateAgency: (name: string, country: string) => void;
  onToast: (msg: string) => void;
}

function SubHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="px-4 pt-4 pb-3 flex items-center gap-3 shrink-0 border-b border-white/10">
      <button
        onClick={onBack}
        aria-label="Back to profile"
        className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <h1 className="text-[17px] font-bold text-white truncate">{title}</h1>
    </header>
  );
}

export function ScreensProfile({
  screen,
  user,
  gifts,
  giftsError,
  coinPackages,
  agencies,
  coinSellers,
  transactions,
  onNavigate,
  onUpdateUser,
  onBuyCoins,
  onActivateVip,
  onWithdraw,
  onJoinAgency,
  onCreateAgency,
  onToast,
}: ScreensProfileProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [giftFilter, setGiftFilter] = useState<string>("All");
  const [rankPeriod, setRankPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");
  const [agencyTab, setAgencyTab] = useState<"join" | "create">("join");
  const [agencyName, setAgencyName] = useState("");
  const [agencyCountry, setAgencyCountry] = useState("USA");
  const [withdrawAmount, setWithdrawAmount] = useState("10000");
  const [withdrawMethod, setWithdrawMethod] = useState("PayPal");
  const [withdrawAccount, setWithdrawAccount] = useState("");

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const url = await uploadUserAvatar(user.uid, file);
      onUpdateUser({ photo: url, avatarUrl: url });
      onToast("Profile DP updated");
    } catch {
      onToast("Failed to upload photo");
    }
  };

  if (screen === "profile") {
    const menuItems: Array<{
      id: AppScreen;
      label: string;
      sub: string;
      icon: React.ReactNode;
      accent: string;
    }> = [
      { id: "wallet", label: "Wallet", sub: `${user.coins.toLocaleString()} coins`, icon: <Wallet className="w-4 h-4" />, accent: "from-violet-500 to-fuchsia-500" },
      { id: "coins-store", label: "Coins Store", sub: "Bonus packs", icon: <Coins className="w-4 h-4" />, accent: "from-amber-400 to-orange-500" },
      { id: "vip", label: "VIP Center", sub: `Tier ${user.vipTier} active`, icon: <Crown className="w-4 h-4" />, accent: "from-pink-500 to-rose-500" },
      { id: "gifts", label: "Gifts", sub: `${gifts.length} virtual gifts`, icon: <Gift className="w-4 h-4" />, accent: "from-fuchsia-500 to-pink-500" },
      { id: "agency", label: "Agency", sub: "Join or create", icon: <Building2 className="w-4 h-4" />, accent: "from-indigo-500 to-purple-500" },
      { id: "coin-seller", label: "Coin Seller", sub: "Verified agents", icon: <Store className="w-4 h-4" />, accent: "from-emerald-500 to-teal-500" },
      { id: "store", label: "Store", sub: "Entries & frames", icon: <ShoppingBag className="w-4 h-4" />, accent: "from-pink-500 to-fuchsia-600" },
      { id: "backpack", label: "Backpack", sub: `${(user.ownedItemIds || []).length} owned items`, icon: <Backpack className="w-4 h-4" />, accent: "from-purple-500 to-indigo-500" },
      { id: "top-gifter", label: "Top Gifter", sub: "Global rankings", icon: <Trophy className="w-4 h-4" />, accent: "from-amber-400 to-pink-500" },
      { id: "withdraw", label: "Withdraw", sub: `$${(user.beans / 200).toFixed(2)} available`, icon: <ArrowDownToLine className="w-4 h-4" />, accent: "from-sky-500 to-indigo-500" },
    ];

    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-y-auto no-scrollbar pb-24">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarUpload}
          className="hidden"
        />

        {/* Profile Top Header */}
        <header className="px-4 pt-4 pb-2 flex items-center justify-between shrink-0">
          <span className="text-[18px] font-extrabold">Profile</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate("signup")}
              aria-label="Edit profile"
              className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
            >
              <UserCog className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate("settings")}
              aria-label="Settings"
              className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* User Avatar & Stats Card matching screenshot right peek */}
        <div className="px-4 pt-2 pb-4 flex items-center gap-3.5">
          <button
            onClick={() => fileRef.current?.click()}
            className="relative w-[76px] h-[76px] rounded-full shrink-0 group cursor-pointer"
            aria-label="Upload avatar"
          >
            <div className={`w-full h-full rounded-full overflow-hidden border-[3px] border-[#FF5CA8] shadow-lg shadow-pink-900/50 ${getFrameClass(user.equippedFrameId)}`}>
              <HostPortrait
                portrait={user.portrait}
                avatarUrl={user.photo || user.avatarUrl}
                alt={user.name}
                variant="circle"
              />
            </div>
            <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full nexo-pink-btn flex items-center justify-center border border-white/60">
              <Camera className="w-3 h-3 text-white" />
            </span>
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[20px] font-extrabold text-white truncate">{user.name}</h2>
              <CountryFlag code={user.countryCode} className="w-4 h-3 rounded-[2px]" />
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-white/75">
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(user.nexoId).catch(() => {});
                  onToast(`Copied ID ${user.nexoId}`);
                }}
                className="inline-flex items-center gap-1 hover:text-white cursor-pointer tabular-nums"
              >
                ID: {user.nexoId}
                <Copy className="w-3 h-3" />
              </button>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[9px] font-extrabold text-[#2B0C4A] tabular-nums">
                Lv.{user.level}
              </span>
              {user.vipTier > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF2E93] to-purple-500 text-[9px] font-extrabold text-white">
                  VIP {user.vipTier}
                </span>
              )}
            </div>
            <p className="text-[11px] text-pink-200/85 mt-1 truncate">
              {user.email || user.bio}
            </p>
          </div>
        </div>

        {/* Visitors / Followers / Following strip */}
        <div className="px-4 mb-4">
          <div className="nexo-card-glass rounded-2xl p-3 grid grid-cols-3 text-center">
            <div>
              <div className="text-[17px] font-extrabold text-white tabular-nums">
                {(user.visitors / 1000).toFixed(1)}K
              </div>
              <div className="text-[10px] text-white/70">Visitors</div>
            </div>
            <div className="border-x border-white/12">
              <div className="text-[17px] font-extrabold text-white tabular-nums">
                {user.followers.toLocaleString()}
              </div>
              <div className="text-[10px] text-white/70">Followers</div>
            </div>
            <div>
              <div className="text-[17px] font-extrabold text-white tabular-nums">
                {user.following}
              </div>
              <div className="text-[10px] text-white/70">Following</div>
            </div>
          </div>
        </div>

        {/* Quick Balance Strip */}
        <div className="px-4 mb-4 grid grid-cols-2 gap-2.5">
          <button
            onClick={() => onNavigate("coins-store")}
            className="rounded-2xl p-3 bg-gradient-to-r from-[#FF2E93]/35 to-[#9C27B0]/45 border border-pink-300/25 text-left cursor-pointer"
          >
            <div className="text-[10px] text-pink-100 font-semibold">Coins Balance</div>
            <div className="text-[19px] font-extrabold text-amber-300 tabular-nums mt-0.5">
              {user.coins.toLocaleString()}
            </div>
          </button>
          <button
            onClick={() => onNavigate("withdraw")}
            className="rounded-2xl p-3 bg-gradient-to-r from-indigo-500/35 to-purple-600/45 border border-white/20 text-left cursor-pointer"
          >
            <div className="text-[10px] text-indigo-100 font-semibold">Beans Earnings</div>
            <div className="text-[19px] font-extrabold text-white tabular-nums mt-0.5">
              {user.beans.toLocaleString()}
            </div>
          </button>
        </div>

        {/* Menu Grid / List */}
        <div className="px-4 grid grid-cols-2 gap-2.5 mb-4">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="nexo-card-glass rounded-2xl p-3 flex items-center gap-2.5 text-left hover:bg-white/18 active:scale-[0.98] transition-all cursor-pointer"
            >
              <span
                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${item.accent} flex items-center justify-center text-white shrink-0 shadow-md`}
              >
                {item.icon}
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[12px] font-bold text-white truncate">{item.label}</div>
                <div className="text-[10px] text-white/65 truncate">{item.sub}</div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/50 shrink-0" />
            </button>
          ))}
        </div>

        {/* Settings Row (NO Admin Panel or Setup Guide rows anywhere in app) */}
        <div className="px-4">
          <button
            onClick={() => onNavigate("settings")}
            className="w-full nexo-card-glass rounded-2xl p-3.5 flex items-center justify-between text-left hover:bg-white/16 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF2E93] to-[#7B2CBF] flex items-center justify-center text-white shrink-0">
                <Settings className="w-4 h-4" />
              </span>
              <div>
                <div className="text-[13px] font-bold text-white">Settings</div>
                <div className="text-[10px] text-white/65">
                  Account, language, privacy, help &amp; logout
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </div>
    );
  }

  if (screen === "wallet") {
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Wallet" onBack={() => onNavigate("profile")} />
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 space-y-4">
          <div className="rounded-3xl p-5 bg-gradient-to-br from-[#FF2E93] via-[#B429B6] to-[#4A148C] border border-white/25 shadow-xl">
            <div className="text-xs text-white/80">Total Coins</div>
            <div className="text-[32px] font-extrabold tabular-nums mt-0.5">
              {user.coins.toLocaleString()}
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/20 text-xs">
              <div>
                <div className="text-white/75 text-[10px]">Beans Earnings</div>
                <div className="font-bold tabular-nums">{user.beans.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-white/75 text-[10px]">Est. Cash Value</div>
                <div className="font-bold text-amber-200 tabular-nums">
                  ${(user.beans / 200).toFixed(2)}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <button
                onClick={() => onNavigate("coins-store")}
                className="h-10 rounded-full bg-white text-[#6A1B9A] text-xs font-extrabold cursor-pointer"
              >
                Recharge Coins
              </button>
              <button
                onClick={() => onNavigate("withdraw")}
                className="h-10 rounded-full bg-black/30 border border-white/30 text-white text-xs font-bold cursor-pointer"
              >
                Withdraw
              </button>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold mb-2.5">Recent Transactions</h2>
            <div className="space-y-2">
              {transactions.length === 0 && (
                <div className="nexo-card-glass rounded-2xl p-6 text-center text-xs text-white/65">
                  No transactions yet.
                </div>
              )}
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="nexo-card-glass rounded-2xl p-3 flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{tx.title}</div>
                    <div className="text-[10px] text-white/65">{tx.date} · {tx.status}</div>
                  </div>
                  <span
                    className={`text-xs font-extrabold tabular-nums shrink-0 ${
                      tx.amountLabel.startsWith("+")
                        ? "text-emerald-300"
                        : tx.amountLabel.startsWith("-")
                        ? "text-pink-300"
                        : "text-amber-300"
                    }`}
                  >
                    {tx.amountLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "coins-store") {
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Coins Store" onBack={() => onNavigate("profile")} />
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24">
          <div className="nexo-card-glass rounded-2xl p-3.5 flex items-center justify-between mb-4">
            <div>
              <div className="text-[11px] text-white/70">Current Balance</div>
              <div className="text-[22px] font-extrabold text-amber-300 tabular-nums">
                {user.coins.toLocaleString()} coins
              </div>
            </div>
            <button
              onClick={() => onNavigate("coin-seller")}
              className="px-3 py-1.5 rounded-full bg-white/15 text-[11px] font-semibold text-white cursor-pointer"
            >
              Coin Sellers
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {coinPackages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => onBuyCoins(pkg.coins, pkg.bonus, pkg.priceUsd)}
                className={`relative rounded-2xl p-4 flex flex-col items-center text-center cursor-pointer transition-transform active:scale-95 border ${
                  pkg.popular
                    ? "bg-gradient-to-b from-[#FF2E93]/40 to-[#7B2CBF]/50 border-[#FF5CA8]"
                    : "nexo-card-glass border-white/15"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-2 px-2.5 py-0.5 rounded-full nexo-pink-btn text-[9px] font-extrabold">
                    Popular
                  </span>
                )}
                <Coins className="w-7 h-7 text-amber-300 mb-1.5" />
                <div className="text-[18px] font-extrabold tabular-nums">
                  {pkg.coins.toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-300 font-semibold mb-3">
                  +{pkg.bonus} bonus
                </div>
                <span className="w-full py-1.5 rounded-full nexo-pink-btn text-xs font-bold">
                  {pkg.priceUsd}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (screen === "vip") {
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="VIP Membership" onBack={() => onNavigate("profile")} />
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 space-y-3">
          {VIP_TIERS.map((tier) => {
            const isActive = user.vipTier === tier.level;
            return (
              <div
                key={tier.level}
                className="rounded-3xl p-4 border border-white/20 shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${tier.colorFrom}CC 0%, ${tier.colorTo}AA 100%)`,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-amber-200" />
                    <span className="text-[16px] font-extrabold">{tier.name}</span>
                  </div>
                  <span className="text-[11px] font-bold bg-black/25 px-2.5 py-1 rounded-full tabular-nums">
                    {tier.monthlyCoins.toLocaleString()} / mo
                  </span>
                </div>
                <ul className="space-y-1 mb-3">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="text-[12px] text-white/95 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-amber-200 shrink-0" />
                      {perk}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => onActivateVip(tier.level, tier.monthlyCoins)}
                  disabled={isActive}
                  className="w-full h-10 rounded-full bg-white text-[#5B1FA6] text-xs font-extrabold cursor-pointer disabled:opacity-70"
                >
                  {isActive ? "Active Tier" : `Activate ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (screen === "gifts") {
    const activeGifts = gifts.filter((g) => g.active === true);
    const categories = [
      "All",
      ...Array.from(
        new Set(activeGifts.map((g) => g.category).filter((c) => Boolean(c && c.trim())))
      ),
    ];
    const currentCat = categories.includes(giftFilter) ? giftFilter : "All";
    const shown =
      currentCat === "All"
        ? activeGifts
        : activeGifts.filter((g) => g.category === currentCat);
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Gifts Catalog" onBack={() => onNavigate("profile")} />
        {categories.length > 1 && (
          <div className="px-4 pt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setGiftFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 cursor-pointer ${
                  currentCat === cat ? "nexo-pink-btn text-white" : "bg-white/12 text-white/75"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 pb-24 space-y-3">
          {giftsError && (
            <div className="rounded-2xl bg-rose-500/20 border border-rose-300/45 p-3 flex items-start gap-2 text-xs text-rose-100 break-words">
              <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="font-bold text-white">Firestore Error (gifts)</div>
                <div className="mt-0.5 text-[11px] leading-snug">{giftsError}</div>
              </div>
            </div>
          )}
          {shown.length === 0 ? (
            <div className="nexo-card-glass rounded-3xl p-10 text-center mt-2">
              <Gift className="w-9 h-9 text-pink-300 mx-auto mb-2" />
              <div className="text-[14px] font-extrabold text-white">No active gifts available</div>
              <p className="text-[11px] text-white/65 mt-1">
                Active gifts in Firestore <code>nexo-live-22916</code> / <code>gifts</code> appear here live.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2.5 content-start">
              {shown.map((gift) => (
                <div
                  key={gift.id}
                  className="nexo-card-glass rounded-2xl p-3 flex flex-col items-center text-center"
                >
                  {gift.imageUrl ? (
                    <img
                      src={gift.imageUrl}
                      alt={gift.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover mb-1.5 border border-white/15"
                    />
                  ) : (
                    <div
                      title={gift.artworkKey || gift.name}
                      className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-2xl mb-1.5"
                    >
                      {gift.emoji}
                    </div>
                  )}
                  <span className="text-[11px] font-bold text-white truncate w-full">{gift.name}</span>
                  <span className="text-[10px] text-amber-300 font-bold tabular-nums mt-0.5">
                    {gift.coinPrice.toLocaleString()} coins
                  </span>
                  <span className="text-[9px] text-white/60 mt-0.5 truncate w-full">
                    {gift.videoUrl ? "Video Gift" : gift.category}
                  </span>
                  {gift.artworkKey && (
                    <span className="text-[8px] text-pink-200/75 font-mono truncate w-full mt-0.5">
                      {gift.artworkKey}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (screen === "agency") {
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Agency Center" onBack={() => onNavigate("profile")} />
        <div className="px-4 pt-3 flex gap-2 shrink-0">
          <button
            onClick={() => setAgencyTab("join")}
            className={`flex-1 h-9 rounded-full text-xs font-bold cursor-pointer ${
              agencyTab === "join" ? "nexo-pink-btn text-white" : "bg-white/12 text-white/75"
            }`}
          >
            Join Agency
          </button>
          <button
            onClick={() => setAgencyTab("create")}
            className={`flex-1 h-9 rounded-full text-xs font-bold cursor-pointer ${
              agencyTab === "create" ? "nexo-pink-btn text-white" : "bg-white/12 text-white/75"
            }`}
          >
            Create Agency
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 pb-24 space-y-2.5">
          {agencyTab === "join" ? (
            agencies.length === 0 ? (
              <div className="nexo-card-glass rounded-2xl p-8 text-center">
                <Building2 className="w-8 h-8 text-pink-300 mx-auto mb-2" />
                <div className="text-[13px] font-bold">No agencies yet</div>
                <p className="text-[11px] text-white/65 mt-1">
                  Switch to Create Agency to launch the first one.
                </p>
              </div>
            ) : (
            agencies.map((ag) => (
              <div key={ag.id} className="nexo-card-glass rounded-2xl p-3 flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden border border-white/25 shrink-0">
                  <HostPortrait portrait={ag.portrait} alt={ag.name} variant="circle" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-[13px] font-bold truncate">{ag.name}</span>
                    {ag.verified && <ShieldCheck className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                  </div>
                  <div className="text-[10px] text-white/70 flex items-center gap-1 mt-0.5">
                    <CountryFlag code={ag.countryCode} className="w-3.5 h-2.5 rounded-[2px]" />
                    <span>{ag.hostCount} hosts</span>
                    <span>·</span>
                    <span>{ag.commissionRate}% share</span>
                  </div>
                </div>
                <button
                  onClick={() => onJoinAgency(ag)}
                  className="px-3 py-1.5 rounded-full nexo-pink-btn text-[11px] font-bold cursor-pointer shrink-0"
                >
                  {user.agencyId === ag.id ? "Joined" : "Join"}
                </button>
              </div>
            )))
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!agencyName.trim()) {
                  onToast("Enter an agency name");
                  return;
                }
                onCreateAgency(agencyName.trim(), agencyCountry);
                setAgencyName("");
                setAgencyTab("join");
              }}
              className="nexo-card-glass rounded-3xl p-4 space-y-3"
            >
              <h2 className="text-sm font-bold">Launch Your Host Agency</h2>
              <p className="text-[11px] text-white/70">
                Earn up to 22% commission when your hosts stream live on NEXO Live.
              </p>
              <input
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                placeholder="Agency name"
                className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/18 text-xs text-white placeholder:text-white/55 focus:outline-none"
              />
              <input
                value={agencyCountry}
                onChange={(e) => setAgencyCountry(e.target.value)}
                placeholder="Country / Region"
                className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/18 text-xs text-white placeholder:text-white/55 focus:outline-none"
              />
              <button
                type="submit"
                className="nexo-pink-btn w-full h-11 rounded-full text-xs font-bold text-white cursor-pointer"
              >
                Create Agency
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (screen === "coin-seller") {
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Verified Coin Sellers" onBack={() => onNavigate("profile")} />
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 pb-24 space-y-2.5">
          {coinSellers.length === 0 && (
            <div className="nexo-card-glass rounded-2xl p-8 text-center">
              <Store className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
              <div className="text-[13px] font-bold">No verified coin sellers yet</div>
              <p className="text-[11px] text-white/65 mt-1">
                Use Coins Store to recharge anytime.
              </p>
            </div>
          )}
          {coinSellers.map((seller) => (
            <div key={seller.id} className="nexo-card-glass rounded-2xl p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-emerald-400/70 shrink-0">
                  <HostPortrait portrait={seller.portrait} alt={seller.name} variant="circle" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-[13px] font-bold truncate">{seller.name}</span>
                    {seller.verified && <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />}
                  </div>
                  <div className="text-[10px] text-white/70 flex items-center gap-1.5 mt-0.5">
                    <CountryFlag code={seller.countryCode} className="w-3.5 h-2.5 rounded-[2px]" />
                    <span>{seller.region}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-extrabold text-amber-300">{seller.ratePer1000}</div>
                  <div className="text-[9px] text-white/60">per 1K coins</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/10 text-[10px] text-white/75">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                  {seller.rating} · Stock {seller.stock}
                </span>
                <button
                  onClick={() => onToast(`Contacting ${seller.name} (${seller.whatsapp})`)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full nexo-pink-btn text-[11px] font-bold text-white cursor-pointer"
                >
                  <MessageSquare className="w-3 h-3" />
                  Buy Coins
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (screen === "top-gifter") {
    const multiplier = rankPeriod === "Daily" ? 1 : rankPeriod === "Weekly" ? 6 : 24;
    return (
      <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
        <SubHeader title="Top Gifter Leaderboard" onBack={() => onNavigate("profile")} />
        <div className="px-4 pt-3 flex gap-1.5 shrink-0">
          {(["Daily", "Weekly", "Monthly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setRankPeriod(p)}
              className={`flex-1 h-9 rounded-full text-xs font-bold cursor-pointer ${
                rankPeriod === p ? "nexo-pink-btn text-white" : "bg-white/12 text-white/75"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24">
          {TOP_GIFTERS.length === 0 ? (
            <div className="nexo-card-glass rounded-3xl p-10 text-center mt-4">
              <Trophy className="w-10 h-10 text-amber-300 mx-auto mb-2" />
              <div className="text-[15px] font-extrabold text-white">No gifters yet</div>
              <p className="text-[11px] text-white/65 mt-1">
                Send a gift in a live stream or voice room to appear on the leaderboard.
              </p>
            </div>
          ) : (
            <>
              {/* Podium Top 3 */}
              <div className="grid grid-cols-3 gap-2 items-end mb-5 pt-3">
                {[TOP_GIFTERS[1], TOP_GIFTERS[0], TOP_GIFTERS[2]].filter(Boolean).map((g, i) => {
                  const isFirst = i === 1;
                  return (
                    <div key={g.name} className="flex flex-col items-center text-center">
                      <div className="relative">
                        {isFirst && (
                          <Crown className="w-6 h-6 text-amber-300 mx-auto -mb-1 drop-shadow-md" />
                        )}
                        <div
                          className={`rounded-full overflow-hidden border-[3px] ${
                            isFirst
                              ? "w-[74px] h-[74px] border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]"
                              : "w-[58px] h-[58px] border-pink-300"
                          }`}
                        >
                          <HostPortrait portrait={g.portrait} alt={g.name} variant="circle" />
                        </div>
                      </div>
                      <div className="text-[11px] font-bold mt-1.5 truncate max-w-full">{g.name}</div>
                      <div className="text-[10px] text-amber-300 font-bold tabular-nums">
                        {(g.totalCoins * multiplier).toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                {TOP_GIFTERS.map((g) => (
                  <div key={g.rank} className="nexo-card-glass rounded-2xl p-3 flex items-center gap-3">
                    <span className="w-6 text-center text-sm font-extrabold text-amber-300 tabular-nums">
                      {g.rank}
                    </span>
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-white/25 shrink-0">
                      <HostPortrait portrait={g.portrait} alt={g.name} variant="circle" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13px] font-bold truncate flex items-center gap-1.5">
                        {g.name}
                        <CountryFlag code={g.countryCode} className="w-3.5 h-2.5 rounded-[2px]" />
                      </div>
                      <div className="text-[10px] text-white/65">LV {g.level} · VIP {g.vipTier}</div>
                    </div>
                    <span className="text-xs font-extrabold text-pink-200 tabular-nums">
                      {(g.totalCoins * multiplier).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // withdraw screen
  const beansNum = Number(withdrawAmount) || 0;
  const usdEstimate = (beansNum / 200).toFixed(2);
  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
      <SubHeader title="Withdraw Earnings" onBack={() => onNavigate("profile")} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (beansNum < 2000) {
            onToast("Minimum withdrawal is 2,000 beans ($10)");
            return;
          }
          if (beansNum > user.beans) {
            onToast("Insufficient beans balance");
            return;
          }
          if (!withdrawAccount.trim()) {
            onToast("Enter your payout account");
            return;
          }
          onWithdraw(beansNum, withdrawMethod, withdrawAccount.trim());
          setWithdrawAccount("");
        }}
        className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 space-y-4"
      >
        <div className="nexo-card-glass rounded-3xl p-4 text-center">
          <div className="text-xs text-white/70">Available Beans</div>
          <div className="text-[28px] font-extrabold text-white tabular-nums mt-0.5">
            {user.beans.toLocaleString()}
          </div>
          <div className="text-xs text-amber-300 font-semibold mt-1">
            200 Beans = $1.00 USD
          </div>
        </div>

        <div>
          <label className="text-xs font-bold block mb-2">Payout Method</label>
          <div className="grid grid-cols-2 gap-2">
            {["PayPal", "Bank Transfer", "USDT (TRC20)", "Wise"].map((method) => (
              <button
                type="button"
                key={method}
                onClick={() => setWithdrawMethod(method)}
                className={`h-10 rounded-xl text-xs font-semibold cursor-pointer border ${
                  withdrawMethod === method
                    ? "bg-[#FF2E93]/35 border-[#FF5CA8] text-white"
                    : "bg-white/10 border-white/15 text-white/75"
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold block mb-1.5">Beans Amount</label>
            <input
              type="number"
              min={2000}
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-full h-11 px-4 rounded-xl bg-white/12 border border-white/18 text-sm text-white tabular-nums focus:outline-none focus:border-[#FF5CA8]"
            />
            <div className="text-[11px] text-emerald-300 font-semibold mt-1">
              You receive: ${usdEstimate} USD
            </div>
          </div>

          <div>
            <label className="text-xs font-bold block mb-1.5">{withdrawMethod} Account / Address</label>
            <input
              value={withdrawAccount}
              onChange={(e) => setWithdrawAccount(e.target.value)}
              placeholder={`Enter your ${withdrawMethod} details`}
              className="w-full h-11 px-4 rounded-xl bg-white/12 border border-white/18 text-sm text-white placeholder:text-white/50 focus:outline-none focus:border-[#FF5CA8]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="nexo-pink-btn w-full h-12 rounded-full text-sm font-bold text-white cursor-pointer"
        >
          Request Withdrawal (${usdEstimate})
        </button>
      </form>
    </div>
  );
}
