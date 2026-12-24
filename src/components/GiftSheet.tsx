import { useMemo, useState } from "react";
import { X, Coins, Gift as GiftIcon, Play, AlertTriangle } from "lucide-react";
import type { GiftItem } from "../types/app";

interface GiftSheetProps {
  open: boolean;
  recipientName: string;
  userCoins: number;
  gifts: GiftItem[];
  giftsError?: string | null;
  onClose: () => void;
  onSendGift: (gift: GiftItem) => void;
  onOpenStore: () => void;
}

export function GiftSheet({
  open,
  recipientName,
  userCoins,
  gifts,
  giftsError,
  onClose,
  onSendGift,
  onOpenStore,
}: GiftSheetProps) {
  const [category, setCategory] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string>("");

  const activeGifts = useMemo(() => gifts.filter((g) => g.active === true), [gifts]);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(activeGifts.map((g) => g.category).filter((c) => Boolean(c && c.trim())))
    );
    return ["All", ...unique];
  }, [activeGifts]);

  if (!open) return null;

  const activeTab = categories.includes(category) ? category : "All";
  const filtered =
    activeTab === "All"
      ? activeGifts
      : activeGifts.filter((g) => g.category === activeTab);
  const selectedGift = activeGifts.find((g) => g.id === selectedId) || filtered[0];

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/55 backdrop-blur-[2px] animate-fade-in">
      <div className="flex-1" onClick={onClose} />
      <div className="animate-sheet-in rounded-t-[28px] bg-gradient-to-b from-[#4B1484] via-[#341169] to-[#23094B] border-t border-white/20 px-4 pt-3 pb-5 shadow-2xl">
        <div className="w-10 h-1 rounded-full bg-white/30 mx-auto mb-3" />

        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Send Gift</h3>
            <p className="text-[11px] text-white/65">To {recipientName}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenStore();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/15 text-xs font-semibold text-amber-300 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5" />
              <span className="tabular-nums">{userCoins.toLocaleString()}</span>
              <span className="text-white/75 text-[10px]">+</span>
            </button>
            <button
              onClick={onClose}
              aria-label="Close gifts"
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/80 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic category tabs from Firestore gifts */}
        {categories.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-3">
            {categories.map((tab) => (
              <button
                key={tab}
                onClick={() => setCategory(tab)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeTab === tab
                    ? "nexo-pink-btn text-white"
                    : "bg-white/10 text-white/70 hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Exact Firestore error message */}
        {giftsError && (
          <div className="mb-3 rounded-2xl bg-rose-500/20 border border-rose-300/45 px-3 py-2.5 flex items-start gap-2 text-[11px] text-rose-100 break-words">
            <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-bold text-white">Firestore Error (gifts)</div>
              <div className="mt-0.5 leading-snug">{giftsError}</div>
            </div>
          </div>
        )}

        {/* Active Gifts Grid (strictly from Firestore where active == true) */}
        {filtered.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl bg-white/6 border border-white/10 mb-3">
            <GiftIcon className="w-8 h-8 text-pink-300/85 mx-auto mb-2" />
            <div className="text-xs font-extrabold text-white">No active gifts available</div>
            <p className="text-[10px] text-white/65 mt-1 max-w-[240px] mx-auto">
              Active gifts from Firestore <code>nexo-live-22916</code> / <code>gifts</code> appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 max-h-[220px] overflow-y-auto no-scrollbar pb-3">
            {filtered.map((gift) => {
              const active = selectedGift?.id === gift.id;
              return (
                <button
                  key={gift.id}
                  onClick={() => setSelectedId(gift.id)}
                  className={`relative rounded-2xl p-2 flex flex-col items-center justify-center transition-all cursor-pointer border ${
                    active
                      ? "bg-pink-500/25 border-[#FF2E93] shadow-[0_0_16px_rgba(255,46,147,0.35)]"
                      : "bg-white/8 border-white/10 hover:bg-white/12"
                  }`}
                >
                  {gift.videoUrl && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/65 border border-white/25 flex items-center justify-center">
                      <Play className="w-2 h-2 text-pink-300 fill-pink-300" />
                    </span>
                  )}
                  {gift.imageUrl ? (
                    <img
                      src={gift.imageUrl}
                      alt={gift.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover mb-1 border border-white/15"
                    />
                  ) : (
                    <div
                      title={gift.artworkKey || gift.name}
                      className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 mb-1 flex items-center justify-center text-xl leading-none"
                    >
                      {gift.emoji}
                    </div>
                  )}
                  <span className="text-[10px] font-semibold text-white truncate w-full text-center">
                    {gift.name}
                  </span>
                  <span className="text-[10px] font-bold text-amber-300 tabular-nums mt-0.5">
                    {gift.coinPrice.toLocaleString()}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2 pt-2 border-t border-white/10">
          <div className="flex-1 text-xs text-white/75 truncate">
            {selectedGift
              ? `${selectedGift.name} · ${selectedGift.coinPrice.toLocaleString()} coins${
                  selectedGift.videoUrl ? " · Video" : ""
                }`
              : "No gift selected"}
          </div>
          <button
            disabled={!selectedGift}
            onClick={() => {
              if (!selectedGift) return;
              onSendGift(selectedGift);
            }}
            className="nexo-pink-btn px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer disabled:opacity-45"
          >
            Send Gift
          </button>
        </div>
      </div>
    </div>
  );
}
