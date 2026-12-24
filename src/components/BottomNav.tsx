import { Home, Mic, Video, MessageCircle, User } from "lucide-react";
import type { AppScreen } from "../types/app";

interface BottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onOpenBroadcastSheet: () => void;
  unreadCount: number;
}

export function BottomNav({
  currentScreen,
  onNavigate,
  onOpenBroadcastSheet,
  unreadCount,
}: BottomNavProps) {
  const isHome = currentScreen === "home" || currentScreen === "explore";
  const isParty = currentScreen === "rooms" || currentScreen === "realmatch";
  const isMessages = currentScreen === "messages";
  const isProfile =
    currentScreen === "profile" ||
    currentScreen === "wallet" ||
    currentScreen === "coins-store" ||
    currentScreen === "vip" ||
    currentScreen === "gifts" ||
    currentScreen === "agency" ||
    currentScreen === "coin-seller" ||
    currentScreen === "top-gifter" ||
    currentScreen === "withdraw";

  return (
    <div className="absolute bottom-3 left-3 right-3 z-40 pointer-events-none">
      <nav
        aria-label="Bottom Navigation"
        className="nexo-nav-glass pointer-events-auto h-[62px] rounded-full px-3 flex items-center justify-between"
      >
        <button
          onClick={() => onNavigate("home")}
          className={`flex flex-col items-center justify-center min-w-[56px] h-12 rounded-full transition-colors cursor-pointer ${
            isHome ? "text-white" : "text-white/65 hover:text-white"
          }`}
        >
          <Home className={`w-[20px] h-[20px] ${isHome ? "fill-white/25" : ""}`} />
          <span className="text-[10px] font-semibold mt-0.5 leading-none">Home</span>
        </button>

        {/* Party tab with Mic icon (NOT Discover) */}
        <button
          onClick={() => onNavigate("rooms")}
          className={`flex flex-col items-center justify-center min-w-[56px] h-12 rounded-full transition-colors cursor-pointer ${
            isParty ? "text-white" : "text-white/65 hover:text-white"
          }`}
        >
          <Mic className={`w-[20px] h-[20px] ${isParty ? "text-pink-300" : ""}`} />
          <span className="text-[10px] font-semibold mt-0.5 leading-none">Party</span>
        </button>

        {/* Center raised pink camera button opens Broadcast & Rooms sheet */}
        <button
          type="button"
          onClick={onOpenBroadcastSheet}
          aria-label="Broadcast & Rooms"
          className="nexo-pink-btn -mt-5 w-[56px] h-[56px] rounded-full flex items-center justify-center text-white border-[3px] border-white/35 transition-transform hover:scale-105 cursor-pointer shrink-0"
        >
          <Video className="w-6 h-6 fill-white/95" />
        </button>

        <button
          onClick={() => onNavigate("messages")}
          className={`relative flex flex-col items-center justify-center min-w-[56px] h-12 rounded-full transition-colors cursor-pointer ${
            isMessages ? "text-white" : "text-white/65 hover:text-white"
          }`}
        >
          <div className="relative">
            <MessageCircle className={`w-[20px] h-[20px] ${isMessages ? "fill-white/25" : ""}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1.5 min-w-[14px] h-[14px] px-1 rounded-full bg-[#FF2E93] text-[9px] font-bold text-white flex items-center justify-center border border-white/60">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold mt-0.5 leading-none">Messages</span>
        </button>

        <button
          onClick={() => onNavigate("profile")}
          className={`flex flex-col items-center justify-center min-w-[56px] h-12 rounded-full transition-colors cursor-pointer ${
            isProfile ? "text-white" : "text-white/65 hover:text-white"
          }`}
        >
          <User className={`w-[20px] h-[20px] ${isProfile ? "fill-white/25" : ""}`} />
          <span className="text-[10px] font-semibold mt-0.5 leading-none">Profile</span>
        </button>
      </nav>
    </div>
  );
}
