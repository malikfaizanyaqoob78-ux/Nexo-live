import { useState } from "react";
import { X, Coins } from "lucide-react";
import type { GiftItem } from "../types/app";

interface GiftSheetProps {
  open: boolean;
  recipientName: string;
  userCoins: number;
  gifts: GiftItem[];
  onClose: () => void;
  onSendGift: (gift: GiftItem) => void;
  onOpenStore: () => void;
}

const GIFT_TABS: Array<"All" | GiftItem["category"]> = ["All", "Popular", "Romantic", "Party", "Luxury"];

export function GiftSheet({
  open,
  recipientName,
  userCoins,
  gifts,
  onClose,
  onSendGift,
  onOpenStore,
}: GiftSheetProps) {
  const [category, setCategory] = useState<"All" | GiftItem["category"]>("All");
  const [selectedId, setSelectedId] = useState<string>(gifts[0]?.id || "");

  if (!open) return null;

  const filtered = category === "All" ? gifts : gifts.filter((g) => g.category === category);
  const selectedGift = gifts.find((g) => g.id === selectedId) || filtered[0];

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

        {/* Category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-3">
          {GIFT_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setCategory(tab)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                category === tab
                  ? "nexo-pink-btn text-white"
                  : "bg-white/10 text-white/70 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Gift grid */}
        <div className="grid grid-cols-4 gap-2 max-h-[220px] overflow-y-auto no-scrollbar pb-3">
          {filtered.map((gift) => {
            const active = selectedGift?.id === gift.id;
            return (
              <button
                key={gift.id}
                onClick={() => setSelectedId(gift.id)}
                className={`rounded-2xl p-2 flex flex-col items-center justify-center transition-all cursor-pointer border ${
                  active
                    ? "bg-pink-500/25 border-[#FF2E93] shadow-[0_0_16px_rgba(255,46,147,0.35)]"
                    : "bg-white/8 border-white/10 hover:bg-white/12"
                }`}
              >
                <span className="text-2xl mb-1 leading-none">{gift.emoji}</span>
                <span className="text-[10px] font-semibold text-white truncate w-full text-center">
                  {gift.name}
                </span>
                <span className="text-[10px] font-bold text-amber-300 tabular-nums mt-0.5">
                  {gift.price}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-white/10">
          <div className="flex-1 text-xs text-white/75 truncate">
            {selectedGift ? `${selectedGift.emoji} ${selectedGift.name} · ${selectedGift.price} coins` : "Select a gift"}
          </div>
          <button
            disabled={!selectedGift}
            onClick={() => {
              if (!selectedGift) return;
              onSendGift(selectedGift);
            }}
            className="nexo-pink-btn px-6 py-2.5 rounded-full text-xs font-bold text-white cursor-pointer disabled:opacity-50"
          >
            Send Gift
          </button>
        </div>
      </div>
    </div>
  );
}
