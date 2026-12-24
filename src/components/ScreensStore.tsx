import { useState } from "react";
import {
  ChevronLeft,
  Coins,
  Backpack,
  Check,
  Sparkles,
  Crown,
  Shield,
  MessageSquare,
  CircleDot,
  ShoppingBag,
  Play,
} from "lucide-react";
import { STORE_ITEMS } from "../data/seedData";
import type { AppScreen, StoreCategory, StoreItem, UserProfile } from "../types/app";
import { HostPortrait } from "./AvatarArt";
import { GrandEntryOverlay, getBubbleClass, getFrameClass } from "./LiveEffects";

const CATEGORY_TABS: Array<{ id: StoreCategory; label: string; icon: React.ReactNode }> = [
  { id: "entry", label: "Entries", icon: <Sparkles className="w-3.5 h-3.5" /> },
  { id: "frame", label: "Frames", icon: <CircleDot className="w-3.5 h-3.5" /> },
  { id: "bubble", label: "Bubbles", icon: <MessageSquare className="w-3.5 h-3.5" /> },
  { id: "vip", label: "VIP", icon: <Crown className="w-3.5 h-3.5" /> },
  { id: "guardian", label: "Guardian", icon: <Shield className="w-3.5 h-3.5" /> },
];

function isEquipped(user: UserProfile, item: StoreItem): boolean {
  if (item.category === "frame") return user.equippedFrameId === item.id;
  if (item.category === "bubble") return user.equippedBubbleId === item.id;
  return user.equippedEntryId === item.id;
}

interface StoreScreenProps {
  user: UserProfile;
  onNavigate: (screen: AppScreen) => void;
  onBuyItem: (item: StoreItem) => void;
  onEquipItem: (item: StoreItem) => void;
}

export function StoreScreen({
  user,
  onNavigate,
  onBuyItem,
  onEquipItem,
}: StoreScreenProps) {
  const [activeCat, setActiveCat] = useState<StoreCategory>("entry");
  const [previewEntry, setPreviewEntry] = useState<StoreItem | null>(null);
  const owned = new Set(user.ownedItemIds || []);
  const items = STORE_ITEMS.filter((i) => i.category === activeCat);

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden relative">
      {/* Grand Entry Preview Overlay */}
      {previewEntry && (
        <GrandEntryOverlay
          userName={user.name || "You"}
          entryItem={previewEntry}
          vipTier={previewEntry.category === "vip" ? Math.max(1, user.vipTier) : user.vipTier}
          onDone={() => setPreviewEntry(null)}
        />
      )}

      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            aria-label="Back to profile"
            className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[17px] font-extrabold leading-tight">NEXO Store</h1>
            <div className="text-[10px] text-pink-200/80">Entries, Frames, Bubbles &amp; Effects</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("backpack")}
          className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white/14 border border-white/20 text-[11px] font-bold text-white cursor-pointer"
        >
          <Backpack className="w-3.5 h-3.5 text-pink-300" />
          Backpack
        </button>
      </header>

      {/* Balance Strip */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="nexo-card-glass rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-amber-300" />
            <div>
              <div className="text-[10px] text-white/65 leading-none">Your Coins</div>
              <div className="text-[16px] font-extrabold text-amber-300 tabular-nums mt-0.5">
                {user.coins.toLocaleString()}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("coins-store")}
            className="nexo-pink-btn px-3.5 h-8 rounded-full text-[11px] font-bold text-white cursor-pointer"
          >
            Recharge
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
        {CATEGORY_TABS.map((cat) => {
          const active = activeCat === cat.id;
          return (
            <button
              type="button"
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-all ${
                active
                  ? "nexo-pink-btn border-pink-200/50 text-white"
                  : "bg-white/10 border-white/15 text-white/75 hover:text-white"
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Items Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pt-2 pb-24 space-y-3">
        {items.map((item) => {
          const isOwned = owned.has(item.id);
          const equipped = isEquipped(user, item);
          const canPreviewEntry =
            item.category === "entry" || item.category === "vip" || item.category === "guardian";

          return (
            <div
              key={item.id}
              className="nexo-card-glass rounded-3xl p-3.5 border border-white/18 overflow-hidden relative"
            >
              {item.badgeText && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 text-[9px] font-black text-[#24094E] tracking-wide">
                  {item.badgeText}
                </span>
              )}

              <div className="flex items-center gap-3">
                {/* Visual Preview Tile */}
                <div
                  className="w-[74px] h-[74px] rounded-2xl flex items-center justify-center shrink-0 border border-white/25 relative overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${item.gradientFrom}DD 0%, ${item.gradientTo}CC 100%)`,
                  }}
                >
                  {item.category === "frame" ? (
                    <div className={`w-12 h-12 rounded-full overflow-hidden ${getFrameClass(item.id)}`}>
                      <HostPortrait
                        portrait={user.portrait}
                        avatarUrl={user.photo || user.avatarUrl}
                        alt={user.name || "Preview"}
                        variant="circle"
                      />
                    </div>
                  ) : item.category === "bubble" ? (
                    <div className={`px-2.5 py-1.5 rounded-2xl text-[10px] font-bold ${getBubbleClass(item.id)}`}>
                      Hi! ✨
                    </div>
                  ) : (
                    <span className="text-4xl drop-shadow-lg">{item.icon}</span>
                  )}
                </div>

                <div className="flex-1 min-w-0 pr-12">
                  <div className="text-[14px] font-extrabold text-white truncate">{item.name}</div>
                  <p className="text-[11px] text-white/75 leading-snug mt-0.5 line-clamp-2">
                    {item.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-300 tabular-nums">
                      <Coins className="w-3 h-3" />
                      {item.price.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-white/55">· {item.durationDays} days</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                {canPreviewEntry && (
                  <button
                    type="button"
                    onClick={() => setPreviewEntry(item)}
                    className="inline-flex items-center justify-center gap-1 px-3 h-9 rounded-full bg-white/12 border border-white/20 text-[11px] font-bold text-white cursor-pointer hover:bg-white/20"
                  >
                    <Play className="w-3 h-3" />
                    Preview
                  </button>
                )}

                {isOwned ? (
                  <button
                    type="button"
                    onClick={() => onEquipItem(item)}
                    className={`flex-1 h-9 rounded-full text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer border ${
                      equipped
                        ? "bg-emerald-500/30 border-emerald-300/60 text-emerald-100"
                        : "nexo-pink-btn border-pink-200/40 text-white"
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Equipped
                      </>
                    ) : (
                      "Equip Now"
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBuyItem(item)}
                    className="nexo-pink-btn flex-1 h-9 rounded-full text-[12px] font-extrabold text-white cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Buy ({item.price.toLocaleString()} coins)
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface BackpackScreenProps {
  user: UserProfile;
  onNavigate: (screen: AppScreen) => void;
  onEquipItem: (item: StoreItem) => void;
}

export function BackpackScreen({
  user,
  onNavigate,
  onEquipItem,
}: BackpackScreenProps) {
  const [previewEntry, setPreviewEntry] = useState<StoreItem | null>(null);
  const ownedIds = user.ownedItemIds || [];
  const ownedItems = STORE_ITEMS.filter((i) => ownedIds.includes(i.id));

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden relative">
      {previewEntry && (
        <GrandEntryOverlay
          userName={user.name || "You"}
          entryItem={previewEntry}
          vipTier={previewEntry.category === "vip" ? Math.max(1, user.vipTier) : user.vipTier}
          onDone={() => setPreviewEntry(null)}
        />
      )}

      <header className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate("profile")}
            aria-label="Back to profile"
            className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-[17px] font-extrabold leading-tight">My Backpack</h1>
            <div className="text-[10px] text-pink-200/80">
              {ownedItems.length} owned {ownedItems.length === 1 ? "item" : "items"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate("store")}
          className="nexo-pink-btn inline-flex items-center gap-1.5 px-3 h-8 rounded-full text-[11px] font-bold text-white cursor-pointer"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Store
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-24 space-y-4">
        {/* Live Equipped Look Preview */}
        <div className="nexo-card-glass rounded-3xl p-4 flex items-center gap-3.5">
          <div className={`w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white/30 ${getFrameClass(user.equippedFrameId)}`}>
            <HostPortrait
              portrait={user.portrait}
              avatarUrl={user.photo || user.avatarUrl}
              alt={user.name || "User"}
              variant="circle"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-extrabold truncate">{user.name || "You"}</div>
            <div
              className={`mt-1.5 inline-block rounded-2xl px-3 py-1 text-[11px] font-semibold max-w-full truncate ${getBubbleClass(
                user.equippedBubbleId
              )}`}
            >
              Active chat bubble preview ✨
            </div>
          </div>
        </div>

        {ownedItems.length === 0 ? (
          <div className="nexo-card-glass rounded-3xl px-5 py-14 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/12 border border-white/15 flex items-center justify-center mb-3">
              <Backpack className="w-7 h-7 text-pink-300" />
            </div>
            <div className="text-[15px] font-extrabold text-white">Backpack is empty</div>
            <p className="text-[11px] text-white/68 mt-1 max-w-[220px] mx-auto">
              Visit the NEXO Store to get Entries, Frames, Chat Bubbles, VIP and Guardian effects.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("store")}
              className="nexo-pink-btn mt-4 px-5 h-9 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              Open Store
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {ownedItems.map((item) => {
              const equipped = isEquipped(user, item);
              const isEntryType =
                item.category === "entry" || item.category === "vip" || item.category === "guardian";
              return (
                <div
                  key={item.id}
                  className="nexo-card-glass rounded-2xl p-3 flex flex-col items-center text-center border border-white/18"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-2 border border-white/25"
                    style={{
                      background: `linear-gradient(135deg, ${item.gradientFrom}DD 0%, ${item.gradientTo}CC 100%)`,
                    }}
                  >
                    {item.icon}
                  </div>
                  <div className="text-[12px] font-extrabold text-white truncate w-full">
                    {item.name}
                  </div>
                  <div className="text-[9px] uppercase tracking-wide text-pink-200/80 mb-2.5">
                    {item.category}
                  </div>
                  <div className="flex items-center gap-1.5 w-full">
                    {isEntryType && (
                      <button
                        type="button"
                        onClick={() => setPreviewEntry(item)}
                        aria-label="Preview entry"
                        className="w-8 h-8 rounded-full bg-white/14 border border-white/20 flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Play className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onEquipItem(item)}
                      className={`flex-1 h-8 rounded-full text-[11px] font-bold cursor-pointer border ${
                        equipped
                          ? "bg-emerald-500/30 border-emerald-300/60 text-emerald-100"
                          : "nexo-pink-btn border-pink-200/40 text-white"
                      }`}
                    >
                      {equipped ? "Equipped" : "Equip"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
