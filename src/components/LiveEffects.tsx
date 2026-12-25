import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Crown, Shield, Sparkles, X } from "lucide-react";
import { STORE_ITEMS } from "../data/seedData";
import type { GiftBurst, StoreItem } from "../types/app";

export interface FloatingHeart {
  id: number;
  xPercent: number;
  driftPx: number;
  rotDeg: number;
  color: string;
  size: number;
}

const HEART_COLORS = ["#FF2E93", "#FF5CA8", "#F472B6", "#FBBF24", "#C084FC", "#FB7185"];

export function createHeartBurst(count = 4, baseXPercent = 50): FloatingHeart[] {
  const now = Date.now() + Math.floor(Math.random() * 10000);
  return Array.from({ length: count }, (_, idx) => ({
    id: now + idx,
    xPercent: Math.min(88, Math.max(12, baseXPercent + (Math.random() * 24 - 12))),
    driftPx: Math.round(Math.random() * 76 - 38),
    rotDeg: Math.round(Math.random() * 34 - 17),
    color: HEART_COLORS[(idx + Math.floor(Math.random() * HEART_COLORS.length)) % HEART_COLORS.length],
    size: 20 + Math.floor(Math.random() * 14),
  }));
}

export function FlyingHeartsLayer({ hearts }: { hearts: FloatingHeart[] }) {
  if (hearts.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {hearts.map((h) => {
        const style: CSSProperties = {
          left: `${h.xPercent}%`,
          bottom: "22%",
          fontSize: `${h.size}px`,
          color: h.color,
          ["--drift" as string]: `${h.driftPx}px`,
          ["--rot" as string]: `${h.rotDeg}deg`,
        };
        return (
          <span
            key={h.id}
            style={style}
            className="animate-heart-fly absolute drop-shadow-[0_4px_12px_rgba(255,46,147,0.55)] select-none"
          >
            ♥
          </span>
        );
      })}
    </div>
  );
}

export function getStoreItem(itemId?: string): StoreItem | undefined {
  if (!itemId) return undefined;
  return STORE_ITEMS.find((i) => i.id === itemId);
}

export function getFrameClass(frameId?: string): string {
  switch (frameId) {
    case "frame_neon_pink":
      return "ring-[3px] ring-[#FF2E93] shadow-[0_0_20px_rgba(255,46,147,0.75)]";
    case "frame_gold_crown":
      return "ring-[3px] ring-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.8)]";
    case "frame_diamond_ice":
      return "ring-[3px] ring-sky-300 shadow-[0_0_22px_rgba(56,189,248,0.8)]";
    default:
      return "";
  }
}

export function getBubbleClass(bubbleId?: string): string {
  switch (bubbleId) {
    case "bubble_berry_glow":
      return "bg-gradient-to-r from-[#FF2E93]/85 to-[#7E22CE]/85 border border-pink-200/50 text-white shadow-md shadow-pink-950/40";
    case "bubble_gold_velvet":
      return "bg-gradient-to-r from-[#4C1D95]/92 to-[#B45309]/88 border border-amber-300/65 text-amber-50 shadow-md shadow-amber-950/40";
    case "bubble_cyber_sky":
      return "bg-gradient-to-r from-sky-600/85 to-fuchsia-700/85 border border-sky-200/55 text-white shadow-md shadow-sky-950/40";
    default:
      return "bg-black/38 text-white";
  }
}

export function GrandEntryOverlay({
  userName,
  entryItem,
  vipTier = 0,
  onDone,
}: {
  userName: string;
  entryItem?: StoreItem;
  vipTier?: number;
  onDone?: () => void;
}) {
  const isGuardian = entryItem?.category === "guardian";
  const isVip = entryItem?.category === "vip" || vipTier > 0;
  const gradFrom = entryItem?.gradientFrom || (isVip ? "#A855F7" : "#FF2E93");
  const gradTo = entryItem?.gradientTo || (isVip ? "#EC4899" : "#7B2CBF");
  const label = entryItem
    ? `${entryItem.name}`
    : vipTier > 0
    ? `VIP ${vipTier} Grand Entry`
    : "Entered the room";

  return (
    <div
      className="pointer-events-none absolute inset-x-3 top-20 z-30 overflow-hidden"
      onAnimationEnd={onDone}
    >
      <div
        className="animate-grand-entry rounded-2xl px-3.5 py-2.5 border border-amber-200/55 shadow-[0_12px_36px_rgba(0,0,0,0.5)] flex items-center gap-2.5"
        style={{
          background: `linear-gradient(100deg, ${gradFrom}EE 0%, ${gradTo}E8 100%)`,
        }}
      >
        <div className="w-10 h-10 rounded-xl bg-black/25 border border-white/30 flex items-center justify-center text-2xl shrink-0">
          {entryItem?.icon || (isGuardian ? "🛡️" : isVip ? "👑" : "✨")}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {isGuardian ? (
              <Shield className="w-3.5 h-3.5 text-sky-200 shrink-0" />
            ) : isVip ? (
              <Crown className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            )}
            <span className="text-[12px] font-black text-white truncate">
              {userName || "Guest"}
            </span>
            {(isVip || isGuardian) && (
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[8px] font-extrabold tracking-wide text-amber-200 uppercase shrink-0">
                {isGuardian ? "Guardian" : `VIP ${vipTier || 1}`}
              </span>
            )}
          </div>
          <div className="text-[10px] font-semibold text-white/92 truncate">
            Arrived with {label}
          </div>
        </div>
      </div>
    </div>
  );
}

function playGiftChime(isHighValue: boolean) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    const notes = isHighValue ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isHighValue ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.08 + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.45);
    });
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1000);
  } catch {
    // Ignore audio context restrictions
  }
}

export function FullScreenGiftOverlay({
  burst,
  onFinish,
}: {
  burst: GiftBurst;
  onFinish?: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoUrl = burst.gift.videoUrl;
  const thumbUrl = burst.gift.imageUrl || burst.gift.thumbnailUrl;
  const coinPrice = burst.gift.coinPrice ?? burst.gift.price;
  const isHighValue = coinPrice >= 250 || burst.gift.category === "Luxury";

  useEffect(() => {
    setVideoFailed(false);
    const v = videoRef.current;
    if (!videoUrl || !v) {
      playGiftChime(isHighValue);
      return;
    }
    v.muted = false;
    v.volume = 1;
    v.play().catch(() => {
      // Browser blocked unmuted autoplay — retry muted and chime so feedback always plays
      v.muted = true;
      playGiftChime(isHighValue);
      void v.play().catch(() => setVideoFailed(true));
    });
  }, [burst.id, videoUrl, isHighValue]);

  if (videoUrl && !videoFailed) {
    return (
      <div
        key={burst.id}
        className="absolute inset-0 z-[70] bg-black/92 flex items-center justify-center overflow-hidden animate-fade-in"
      >
        <video
          ref={videoRef}
          src={videoUrl}
          playsInline
          autoPlay
          onEnded={() => onFinish?.()}
          onError={() => setVideoFailed(true)}
          className="w-full h-full object-cover"
        />

        {/* Top Skip / Close button */}
        <button
          type="button"
          onClick={() => onFinish?.()}
          aria-label="Close gift video"
          className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center justify-center text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Bottom Gift Sender Banner */}
        <div className="pointer-events-none absolute inset-x-4 bottom-8 z-10 flex justify-center">
          <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF2E93]/92 via-[#9B27B0]/92 to-[#3A1173]/92 border border-white/35 shadow-2xl flex items-center gap-3 max-w-full">
            {thumbUrl ? (
              <img
                src={thumbUrl}
                alt={burst.gift.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover border border-white/30 shrink-0"
              />
            ) : (
              <span className="text-3xl shrink-0">{burst.gift.emoji}</span>
            )}
            <div className="min-w-0">
              <div className="text-[13px] font-black text-white truncate">
                {burst.senderName} sent {burst.gift.name}
              </div>
              <div className="text-[10px] font-semibold text-amber-200 truncate">
                to {burst.recipientName}
                {burst.pkSide
                  ? ` · ${burst.pkSide === "pink" ? "Pink Team" : "Blue Team"} +${coinPrice}`
                  : ` · ${coinPrice} coins`}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      key={burst.id}
      className="pointer-events-none absolute inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden"
    >
      {/* Subtle radial spotlight behind gift animation */}
      <div
        className="absolute inset-0 animate-fade-in"
        style={{
          background: isHighValue
            ? `radial-gradient(circle at 50% 45%, ${burst.gift.accentColor}55 0%, rgba(18,3,38,0.68) 65%, transparent 100%)`
            : `radial-gradient(circle at 50% 45%, ${burst.gift.accentColor}38 0%, rgba(18,3,38,0.32) 55%, transparent 100%)`,
        }}
      />
      <div className="animate-gift-fullscreen relative flex flex-col items-center text-center px-6">
        <div
          className="w-28 h-28 rounded-full flex items-center justify-center border-2 border-white/55 shadow-[0_0_55px_rgba(255,46,147,0.8)] mb-3 overflow-hidden"
          style={{
            background: `radial-gradient(circle, ${burst.gift.accentColor}BB 0%, #3A1173DD 100%)`,
          }}
        >
          {thumbUrl ? (
            <img
              src={thumbUrl}
              alt={burst.gift.name}
              referrerPolicy="no-referrer"
              className="w-24 h-24 object-cover rounded-full"
            />
          ) : (
            <span className="text-[64px] leading-none drop-shadow-2xl">{burst.gift.emoji}</span>
          )}
        </div>
        <div className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FF2E93]/92 via-[#9B27B0]/92 to-[#3A1173]/92 border border-white/35 shadow-2xl">
          <div className="text-[13px] font-black text-white">
            {burst.senderName} sent {burst.gift.name}
          </div>
          <div className="text-[10px] font-semibold text-amber-200 mt-0.5">
            to {burst.recipientName}
            {burst.pkSide
              ? ` · ${burst.pkSide === "pink" ? "Pink Team" : "Blue Team"} +${coinPrice}`
              : ` · ${coinPrice} coins`}
          </div>
        </div>
      </div>
    </div>
  );
}
