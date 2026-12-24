import { useState } from "react";
import {
  MapPin,
  Heart,
  X,
  Gift,
  MicOff,
  Mic,
  MessageCircle,
  Video,
  MoreHorizontal,
} from "lucide-react";
import type { AppScreen, HostItem, UserProfile } from "../types/app";
import { CountryFlag, HostPortrait } from "./AvatarArt";

interface ScreensMatchProps {
  hosts: HostItem[];
  currentUser: UserProfile;
  onNavigate: (screen: AppScreen) => void;
  onOpenChat: (host: HostItem) => void;
  onStartVideoCall: (host: HostItem) => void;
  onOpenGift: (host: HostItem) => void;
  onToast: (msg: string) => void;
}

export function ScreensMatch({
  hosts,
  currentUser,
  onNavigate,
  onOpenChat,
  onStartVideoCall,
  onOpenGift,
  onToast,
}: ScreensMatchProps) {
  const [index, setIndex] = useState(0);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [muted, setMuted] = useState(false);

  if (hosts.length === 0) {
    return (
      <div className="nexo-bg-match h-full flex flex-col text-white overflow-hidden">
        <header className="px-4 pt-4 pb-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate("realmatch")}
              className="nexo-pink-btn px-4 py-1.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
            >
              Realmatch
            </button>
            <button
              onClick={() => onNavigate("messages")}
              className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-white/80 hover:text-white cursor-pointer"
            >
              Messages
            </button>
          </div>
          <button
            onClick={() => onNavigate("profile")}
            className="w-9 h-9 rounded-full overflow-hidden border-2 border-white/40 cursor-pointer shrink-0"
            aria-label="My Profile"
          >
            <HostPortrait
              portrait={currentUser.portrait}
              avatarUrl={currentUser.photo || currentUser.avatarUrl}
              alt={currentUser.name || "Profile"}
              variant="circle"
            />
          </button>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pb-24">
          <div className="w-16 h-16 rounded-full bg-white/12 border border-white/15 flex items-center justify-center mb-3">
            <Video className="w-7 h-7 text-pink-300" />
          </div>
          <h2 className="text-[17px] font-extrabold text-white">No one is live yet</h2>
          <p className="text-[12px] text-white/70 mt-1 max-w-[230px]">
            When real creators go live, their profiles will appear here.
          </p>
        </div>
      </div>
    );
  }

  const activeHost = hosts[index % hosts.length];
  const isLiked = likedIds.includes(activeHost.id);

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % hosts.length);
  };

  const handleLike = () => {
    if (!isLiked) {
      setLikedIds((prev) => [...prev, activeHost.id]);
      onToast(`Liked ${activeHost.name}`);
    } else {
      handleNext();
    }
  };

  return (
    <div className="nexo-bg-match h-full flex flex-col text-white overflow-hidden">
      {/* Top toggle: Realmatch / Messages + Avatar */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("realmatch")}
            className="nexo-pink-btn px-4 py-1.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
          >
            Realmatch
          </button>
          <button
            onClick={() => onNavigate("messages")}
            className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-white/80 hover:text-white cursor-pointer"
          >
            Messages
          </button>
        </div>

        <button
          onClick={() => onNavigate("profile")}
          className="w-9 h-9 rounded-full overflow-hidden border-2 border-white/40 cursor-pointer shrink-0"
          aria-label="My Profile"
        >
          <HostPortrait
            portrait={currentUser.portrait}
            avatarUrl={currentUser.avatarUrl}
            alt={currentUser.name}
            variant="circle"
          />
        </button>
      </header>

      {/* Big Vertical Photo Card */}
      <div className="flex-1 px-3.5 pb-2 flex flex-col min-h-0">
        <div className="relative flex-1 rounded-[28px] overflow-hidden border border-white/20 shadow-2xl shadow-purple-950/60">
          <HostPortrait
            portrait={activeHost.portrait}
            avatarUrl={activeHost.avatarUrl}
            alt={activeHost.name}
          />

          {/* Top-left Online badge */}
          <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/42 backdrop-blur-md border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-[11px] font-semibold text-white">Online</span>
          </div>

          {/* Top-right More button */}
          <button
            onClick={() => onToast(`${activeHost.name} · Level ${activeHost.level} · ${activeHost.country}`)}
            aria-label="Host options"
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/35 backdrop-blur-md border border-white/15 flex items-center justify-center text-white cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {/* Bottom gradient scrim */}
          <div className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#190535]/95 via-[#190535]/50 to-transparent" />

          {/* Bottom-left host details */}
          <div className="absolute left-4 bottom-5 right-20">
            <h2 className="text-[26px] font-extrabold text-white leading-tight drop-shadow-sm">
              {activeHost.name}
            </h2>
            <div className="flex items-center gap-1.5 mt-1 text-[13px] font-medium text-white/90">
              <MapPin className="w-3.5 h-3.5 text-pink-300" />
              <CountryFlag code={activeHost.countryCode} className="w-4 h-3 rounded-[2px]" />
              <span>{activeHost.country}</span>
              <span className="text-white/50">·</span>
              <span className="tabular-nums">{activeHost.age}</span>
            </div>
            <p className="text-[12px] text-white/75 mt-1 line-clamp-1">{activeHost.subtitle}</p>
          </div>

          {/* Bottom-right floating action stack: Heart, Gift, Close */}
          <div className="absolute right-3.5 bottom-5 flex flex-col items-center gap-2.5">
            <button
              onClick={handleLike}
              aria-label="Like host"
              className={`w-11 h-11 rounded-full backdrop-blur-md border flex items-center justify-center transition-transform active:scale-90 cursor-pointer ${
                isLiked
                  ? "bg-[#FF2E93] border-pink-200 text-white shadow-lg shadow-pink-500/40"
                  : "bg-black/40 border-white/25 text-white hover:bg-pink-500/40"
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-white" : ""}`} />
            </button>
            <button
              onClick={() => onOpenGift(activeHost)}
              aria-label="Send gift"
              className="w-11 h-11 rounded-full bg-black/40 hover:bg-pink-500/35 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#FF5CA8] transition-transform active:scale-90 cursor-pointer"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button
              onClick={handleNext}
              aria-label="Skip to next host"
              className="w-11 h-11 rounded-full bg-black/40 hover:bg-white/25 backdrop-blur-md border border-white/25 flex items-center justify-center text-white transition-transform active:scale-90 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bottom action bar matching exact request: Mute, Chat, Video Call pink button, Gift, More */}
        <div className="pt-3 pb-[74px] px-2 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              setMuted((m) => !m);
              onToast(muted ? "Audio unmuted" : "Audio muted");
            }}
            className="flex flex-col items-center gap-1 text-white/85 hover:text-white cursor-pointer min-w-[52px]"
          >
            <span className="w-10 h-10 rounded-full bg-white/14 border border-white/15 flex items-center justify-center">
              {muted ? <MicOff className="w-4 h-4 text-pink-300" /> : <Mic className="w-4 h-4" />}
            </span>
            <span className="text-[10px] font-semibold">Mute</span>
          </button>

          <button
            onClick={() => onOpenChat(activeHost)}
            className="flex flex-col items-center gap-1 text-white/85 hover:text-white cursor-pointer min-w-[52px]"
          >
            <span className="w-10 h-10 rounded-full bg-white/14 border border-white/15 flex items-center justify-center">
              <MessageCircle className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-semibold">Chat</span>
          </button>

          <button
            onClick={() => onStartVideoCall(activeHost)}
            className="flex flex-col items-center gap-1 cursor-pointer min-w-[66px]"
          >
            <span className="nexo-pink-btn w-13 h-13 rounded-full flex items-center justify-center border-2 border-white/35 text-white">
              <Video className="w-6 h-6 fill-white/90" />
            </span>
            <span className="text-[10px] font-bold text-pink-100">Video Call</span>
          </button>

          <button
            onClick={() => onOpenGift(activeHost)}
            className="flex flex-col items-center gap-1 text-white/85 hover:text-white cursor-pointer min-w-[52px]"
          >
            <span className="w-10 h-10 rounded-full bg-white/14 border border-white/15 flex items-center justify-center">
              <Gift className="w-4 h-4 text-pink-300" />
            </span>
            <span className="text-[10px] font-semibold">Gift</span>
          </button>

          <button
            onClick={handleNext}
            className="flex flex-col items-center gap-1 text-white/85 hover:text-white cursor-pointer min-w-[52px]"
          >
            <span className="w-10 h-10 rounded-full bg-white/14 border border-white/15 flex items-center justify-center">
              <MoreHorizontal className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-semibold">More</span>
          </button>
        </div>
      </div>
    </div>
  );
}
