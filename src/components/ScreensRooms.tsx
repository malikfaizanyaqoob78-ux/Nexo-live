import { useEffect, useState } from "react";
import {
  Search,
  Bell,
  Users,
  X,
  Mic,
  MicOff,
  Smile,
  LayoutGrid,
  Gift,
  Send,
  Volume2,
  Music,
  Crown,
  Sparkles,
} from "lucide-react";
import { INITIAL_VOICE_SEATS } from "../data/seedData";
import { agoraManager } from "../services/agoraService";
import type {
  AppScreen,
  BannerItem,
  HostItem,
  RoomChatMessage,
  RoomLanguage,
  RoomSeat,
  RoomTab,
  UserProfile,
} from "../types/app";
import { CountryFlag, HostPortrait, PopularEventsBanner } from "./AvatarArt";

const ROOM_TABS: RoomTab[] = ["Hot", "Video", "Voice"];

interface PopularRoomsScreenProps {
  hosts: HostItem[];
  banner?: BannerItem;
  onNavigate: (screen: AppScreen) => void;
  onJoinVoiceRoom: (host: HostItem) => void;
  onJoinVideoHost: (host: HostItem) => void;
  onOpenNotifications: () => void;
}

export function PopularRoomsScreen({
  hosts,
  banner,
  onNavigate,
  onJoinVoiceRoom,
  onJoinVideoHost,
  onOpenNotifications,
}: PopularRoomsScreenProps) {
  const [tab, setTab] = useState<RoomTab>("Voice");

  const filtered = hosts.filter((h) => {
    if (tab === "Video") return h.roomType === "Video Room";
    if (tab === "Voice") return true;
    return h.level >= 18;
  });

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
      {/* Top Bar: Hot / Video / Voice tabs + Search & Bell */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5">
          {ROOM_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all cursor-pointer ${
                tab === t ? "nexo-pink-btn text-white" : "text-white/80 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("explore")}
            aria-label="Search rooms"
            className="w-9 h-9 rounded-full bg-white/15 border border-white/15 flex items-center justify-center cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="w-9 h-9 rounded-full bg-white/15 border border-white/15 flex items-center justify-center cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pb-24">
        {/* POPULAR EVENTS banner */}
        {banner?.active !== false && (
          <PopularEventsBanner
            title={banner?.title || "POPULAR EVENTS"}
            subtitle={banner?.subtitle}
            onClick={() => onJoinVoiceRoom(hosts[0])}
          />
        )}

        {/* Room list header */}
        <div className="flex items-center justify-between mt-4 mb-2.5 px-0.5">
          <h2 className="text-[16px] font-bold text-white">Room</h2>
          <button
            onClick={() => onNavigate("explore")}
            className="text-[12px] font-medium text-white/75 hover:text-white cursor-pointer"
          >
            See All
          </button>
        </div>

        {/* Stacked room cards */}
        <div className="space-y-2.5">
          {filtered.map((host) => (
            <button
              key={host.id}
              onClick={() =>
                host.roomType === "Video Room" && tab === "Video"
                  ? onJoinVideoHost(host)
                  : onJoinVoiceRoom(host)
              }
              className="nexo-room-card w-full p-2.5 rounded-2xl flex items-center gap-3 text-left cursor-pointer active:scale-[0.985] transition-transform"
            >
              <div className="w-[74px] h-[74px] rounded-2xl overflow-hidden border border-white/25 shrink-0">
                <HostPortrait
                  portrait={host.portrait}
                  avatarUrl={host.avatarUrl}
                  alt={host.name}
                  variant="circle"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <CountryFlag code={host.countryCode} className="w-4 h-3 rounded-[2px]" />
                  <span className="text-[14px] font-bold text-white truncate">
                    {host.roomTitle}
                  </span>
                </div>
                <p className="text-[11px] text-white/78 truncate mb-2">{host.subtitle}</p>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-[10px] font-extrabold text-[#301053] tabular-nums">
                    Lv.{host.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 tabular-nums">
                    <Users className="w-3 h-3 text-pink-200" />
                    {host.viewers}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface VoiceRoomScreenProps {
  host: HostItem;
  currentUser: UserProfile;
  roomMessages: RoomChatMessage[];
  initialLanguage?: RoomLanguage;
  onSendRoomMessage: (text: string) => void;
  onClose: () => void;
  onOpenGift: (host: HostItem) => void;
  onToast: (msg: string) => void;
}

const LANGUAGE_GREETINGS: Record<RoomLanguage, string> = {
  English: "Welcome to the VIP party room!",
  Urdu: "خوش آمدید! محفل میں سب کو سلام",
  Saraiki: "جی آیاں نوں! سرائیکی محفل وچ خوش آمدید",
  Arabic: "أهلاً وسهلاً بكم في الغرفة الصوتية!",
};

const QUICK_EMOJIS = ["😍", "🔥", "🎉", "👏", "🌹"];

export function VoiceRoomScreen({
  host,
  currentUser,
  roomMessages,
  initialLanguage = "Urdu",
  onSendRoomMessage,
  onClose,
  onOpenGift,
  onToast,
}: VoiceRoomScreenProps) {
  const [seats, setSeats] = useState<RoomSeat[]>(INITIAL_VOICE_SEATS);
  const [vipSeat, setVipSeat] = useState<RoomSeat>({
    seatNumber: 99,
    userName: "Tariq VIP",
    isOccupied: true,
    isMuted: false,
    isSpeaking: true,
    isVip: true,
    portrait: INITIAL_VOICE_SEATS[0].portrait,
  });
  const [micMuted, setMicMuted] = useState(false);
  const [chatText, setChatText] = useState("");
  const [showSeatGrid, setShowSeatGrid] = useState(true);
  const [showEmojis, setShowEmojis] = useState(false);
  const [language, setLanguage] = useState<RoomLanguage>(initialLanguage);
  const [agoraModeLabel, setAgoraModeLabel] = useState("Voice Live");
  const [entryBannerText, setEntryBannerText] = useState(
    `${currentUser.name} entered the room`
  );

  useEffect(() => {
    let active = true;
    agoraManager
      .joinChannel({
        channel: host.channelName,
        role: "audience",
        enableVideo: false,
      })
      .then((res) => {
        if (!active) return;
        setAgoraModeLabel(res.mode === "agora" ? "Agora Audio" : "Voice Live");
      })
      .catch(() => {});

    return () => {
      active = false;
      void agoraManager.leaveChannel();
    };
  }, [host.channelName]);

  useEffect(() => {
    const t = window.setTimeout(() => setEntryBannerText(""), 4200);
    return () => window.clearTimeout(t);
  }, [entryBannerText]);

  const toggleMic = async () => {
    const next = !micMuted;
    setMicMuted(next);
    await agoraManager.setMicMuted(next);
    onToast(next ? "Microphone muted" : "Microphone live");
  };

  const handleLanguageChange = (lang: RoomLanguage) => {
    setLanguage(lang);
    onSendRoomMessage(LANGUAGE_GREETINGS[lang]);
    setEntryBannerText(`${lang} mode active`);
    onToast(`Room language: ${lang}`);
  };

  const toggleVipSeat = () => {
    setVipSeat((prev) => {
      if (prev.userName === currentUser.name) {
        onToast("Left VIP seat");
        return { ...prev, userName: "VIP Seat", isOccupied: false, isSpeaking: false, portrait: undefined };
      }
      setEntryBannerText(`👑 ${currentUser.name} took the VIP Seat`);
      onToast("Joined VIP Seat");
      return {
        ...prev,
        userName: currentUser.name.split(" ")[0],
        isOccupied: true,
        isMuted: micMuted,
        isSpeaking: !micMuted,
        portrait: currentUser.portrait,
      };
    });
  };

  const toggleSeatJoin = (seatNum: number) => {
    setSeats((prev) =>
      prev.map((seat) => {
        if (seat.seatNumber !== seatNum) return seat;
        if (seat.userName === currentUser.name.split(" ")[0]) {
          onToast(`Left seat ${seatNum}`);
          return { ...seat, userName: "Empty", isOccupied: false, isSpeaking: false, portrait: undefined };
        }
        onToast(`Joined guest seat ${seatNum}`);
        return {
          ...seat,
          userName: currentUser.name.split(" ")[0],
          isOccupied: true,
          isMuted: micMuted,
          isSpeaking: !micMuted,
          portrait: currentUser.portrait,
        };
      })
    );
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendRoomMessage(chatText.trim());
    setChatText("");
  };

  return (
    <div className="nexo-bg-room h-full flex flex-col text-white overflow-hidden relative">
      {/* Decorative musical glow icons */}
      <Music className="absolute right-6 bottom-32 w-14 h-14 text-sky-400/20 rotate-12 pointer-events-none" />
      <Music className="absolute left-4 top-28 w-8 h-8 text-pink-400/20 -rotate-12 pointer-events-none" />

      {/* Top Room Header */}
      <header className="px-3.5 pt-3.5 pb-1.5 flex items-center justify-between gap-2 shrink-0 relative z-10">
        <div className="flex items-center gap-2 bg-black/35 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1 min-w-0">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-pink-400/70 shrink-0">
            <HostPortrait portrait={host.portrait} avatarUrl={host.avatarUrl} alt={host.name} variant="circle" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-bold text-white truncate">{host.roomTitle}</div>
            <div className="text-[10px] text-pink-200/85 truncate flex items-center gap-1">
              <Volume2 className="w-2.5 h-2.5" />
              {agoraModeLabel} · {host.viewers}
            </div>
          </div>
        </div>

        {/* Urdu & Saraiki language buttons */}
        <div className="flex items-center gap-1 shrink-0">
          {(["Urdu", "Saraiki"] as RoomLanguage[]).map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguageChange(lang)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                language === lang
                  ? "nexo-pink-btn border-pink-200/60 text-white"
                  : "bg-black/35 border-white/20 text-white/80 hover:text-white"
              }`}
            >
              {lang}
            </button>
          ))}
          <button
            onClick={onClose}
            aria-label="Leave voice room"
            className="w-8 h-8 rounded-full bg-black/38 border border-white/20 flex items-center justify-center text-white cursor-pointer shrink-0 ml-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Host seat + VIP seat side by side */}
      <div className="flex items-center justify-center gap-8 pt-1.5 pb-1.5 shrink-0 relative z-10">
        {/* Host Seat */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <span className="animate-speak-ring absolute -inset-1 rounded-full border-2 border-[#FF2E93]/80" />
            <div className="w-[62px] h-[62px] rounded-full overflow-hidden border-2 border-amber-300 shadow-[0_0_24px_rgba(255,46,147,0.55)]">
              <HostPortrait portrait={host.portrait} avatarUrl={host.avatarUrl} alt={host.name} variant="circle" />
            </div>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF2E93] to-amber-400 text-[9px] font-extrabold text-white whitespace-nowrap">
              HOST
            </span>
          </div>
          <div className="text-[11px] font-bold text-white mt-2">{host.name.split(" ")[0]}</div>
        </div>

        {/* Dedicated VIP Seat */}
        <button onClick={toggleVipSeat} className="flex flex-col items-center cursor-pointer group">
          <div className="relative">
            <Crown className="w-4 h-4 text-amber-300 absolute -top-3.5 left-1/2 -translate-x-1/2 drop-shadow-md z-10" />
            {vipSeat.isSpeaking && (
              <span className="animate-speak-ring absolute -inset-1 rounded-full border-2 border-amber-300/90" />
            )}
            <div className="w-[62px] h-[62px] rounded-full overflow-hidden border-2 border-amber-300 bg-gradient-to-br from-amber-500/30 to-pink-600/30 shadow-[0_0_22px_rgba(251,191,36,0.45)] flex items-center justify-center group-active:scale-95 transition-transform">
              {vipSeat.isOccupied && vipSeat.portrait ? (
                <HostPortrait portrait={vipSeat.portrait} alt={vipSeat.userName} variant="circle" />
              ) : (
                <Crown className="w-6 h-6 text-amber-300/75" />
              )}
            </div>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[9px] font-extrabold text-[#2B0C4A] whitespace-nowrap">
              VIP
            </span>
          </div>
          <div className="text-[11px] font-bold text-amber-200 mt-2 truncate max-w-[74px]">
            {vipSeat.userName}
          </div>
        </button>
      </div>

      {/* Animated Entry Banner */}
      {entryBannerText && (
        <div className="px-3.5 pb-1 shrink-0 relative z-10 animate-fade-in">
          <div className="w-full rounded-full px-3.5 py-1.5 bg-gradient-to-r from-[#FF2E93]/85 via-purple-600/85 to-amber-500/85 border border-amber-200/45 shadow-lg flex items-center gap-2 text-[11px] font-bold text-white">
            <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
            <span className="truncate">{entryBannerText}</span>
          </div>
        </div>
      )}

      {/* 8 Circular Guest Seats (2 rows of 4) */}
      {showSeatGrid && (
        <div className="px-3 py-1.5 grid grid-cols-4 gap-x-2 gap-y-2.5 shrink-0 relative z-10">
          {seats.map((seat) => (
            <button
              key={seat.seatNumber}
              onClick={() => toggleSeatJoin(seat.seatNumber)}
              className="flex flex-col items-center group cursor-pointer"
            >
              <div className="relative">
                {seat.isSpeaking && (
                  <span className="animate-speak-ring absolute -inset-[3px] rounded-full border border-sky-400/90" />
                )}
                <div
                  className={`w-[54px] h-[54px] rounded-full overflow-hidden border-2 transition-transform group-active:scale-95 flex items-center justify-center ${
                    seat.isOccupied
                      ? "border-white/45 bg-purple-900/60"
                      : "border-dashed border-white/30 bg-white/8"
                  }`}
                >
                  {seat.isOccupied && seat.portrait ? (
                    <HostPortrait portrait={seat.portrait} alt={seat.userName} variant="circle" />
                  ) : (
                    <Mic className="w-5 h-5 text-white/45" />
                  )}
                </div>
                {seat.isMuted && seat.isOccupied && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-black/80 border border-white/30 flex items-center justify-center">
                    <MicOff className="w-2.5 h-2.5 text-pink-400" />
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium text-white/90 mt-1 truncate max-w-[66px]">
                {seat.userName}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Live scrolling chat messages overlay */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-2 flex flex-col justify-end gap-1.5 relative z-10">
        {roomMessages.map((msg) => (
          <div
            key={msg.id}
            className={`self-start max-w-[90%] rounded-2xl px-3 py-1.5 text-[12px] leading-snug backdrop-blur-sm ${
              msg.isGift
                ? "bg-gradient-to-r from-pink-600/75 to-purple-600/75 border border-pink-300/40 text-white font-semibold"
                : msg.isSystem
                ? "bg-black/28 text-white/90"
                : "bg-black/38 text-white"
            }`}
          >
            {msg.isSystem ? (
              <span>
                Welcome <span className="font-bold text-pink-300">{msg.sender}</span> {msg.text}
              </span>
            ) : (
              <span>
                <span className="font-bold text-amber-200 mr-1.5">{msg.sender}:</span>
                {msg.text}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Quick Emoji Popover */}
      {showEmojis && (
        <div className="px-3.5 pb-1 relative z-20 flex items-center gap-2 justify-end animate-fade-in">
          <div className="px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/20 flex items-center gap-2">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => {
                  onSendRoomMessage(em);
                  setShowEmojis(false);
                }}
                className="text-lg hover:scale-125 transition-transform cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Voice Room Control Bar */}
      <form
        onSubmit={handleSend}
        className="px-3 pt-1.5 pb-4 flex items-center gap-2 shrink-0 relative z-10"
      >
        <div className="flex-1 h-10 rounded-full bg-white/14 backdrop-blur-md border border-white/20 px-3 flex items-center gap-2">
          <input
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Type..."
            className="w-full bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="text-pink-200 hover:text-white cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowEmojis((v) => !v)}
          aria-label="Open emoji reactions"
          className="w-10 h-10 rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleMic}
          aria-label="Toggle microphone"
          className={`w-10 h-10 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${
            micMuted
              ? "bg-rose-500/40 border-rose-300/60 text-white"
              : "bg-white/14 border-white/18 text-white"
          }`}
        >
          {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setShowSeatGrid((v) => !v)}
          aria-label="Toggle guest seats"
          className="w-10 h-10 rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onOpenGift(host)}
          aria-label="Send gift"
          className="nexo-pink-btn w-10 h-10 rounded-full flex items-center justify-center text-white border border-white/30 cursor-pointer shrink-0"
        >
          <Gift className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
