import { useEffect, useRef, useState } from "react";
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
  AlertTriangle,
  RotateCcw,
  UserPlus,
  Check,
  Heart,
} from "lucide-react";
import { makeVoiceSeats } from "../data/seedData";
import { livekitManager, type LiveKitRole } from "../services/livekitService";
import type {
  AppScreen,
  BannerItem,
  GuestRequest,
  HostItem,
  RoomChatMessage,
  RoomLanguage,
  RoomSeat,
  RoomSeatCount,
  RoomTab,
  UserProfile,
} from "../types/app";
import { CountryFlag, HostPortrait, PopularEventsBanner } from "./AvatarArt";
import {
  FlyingHeartsLayer,
  GrandEntryOverlay,
  createHeartBurst,
  getBubbleClass,
  getFrameClass,
  getStoreItem,
  type FloatingHeart,
} from "./LiveEffects";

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
            onClick={() => {
              if (hosts[0]) onJoinVoiceRoom(hosts[0]);
            }}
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
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-[10px] font-extrabold text-[#301053] tabular-nums">
                      Lv.{host.level}
                    </span>
                    {host.seatCount && (
                      <span className="px-2 py-0.5 rounded-full bg-white/15 text-[9px] font-bold text-pink-100 tabular-nums">
                        {host.seatCount} seats
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/85 tabular-nums">
                    <Users className="w-3 h-3 text-pink-200" />
                    {host.viewers}
                  </span>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="nexo-card-glass rounded-3xl px-5 py-12 text-center">
              <Users className="w-8 h-8 text-pink-300 mx-auto mb-2" />
              <div className="text-[14px] font-extrabold text-white">No one is live yet</div>
              <p className="text-[11px] text-white/65 mt-1">
                No active party rooms right now. Create one from Home!
              </p>
            </div>
          )}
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
  seatCount?: RoomSeatCount;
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
  seatCount,
  onSendRoomMessage,
  onClose,
  onOpenGift,
  onToast,
}: VoiceRoomScreenProps) {
  const effectiveSeatCount: RoomSeatCount = seatCount || host.seatCount || 8;
  const audioContainerRef = useRef<HTMLDivElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [seats, setSeats] = useState<RoomSeat[]>(() => makeVoiceSeats(effectiveSeatCount));
  const [vipSeat, setVipSeat] = useState<RoomSeat>({
    seatNumber: 99,
    userName: "VIP Seat",
    isOccupied: false,
    isMuted: false,
    isSpeaking: false,
    isVip: true,
  });
  const [guestRequests, setGuestRequests] = useState<GuestRequest[]>([]);
  const [showRequestsSheet, setShowRequestsSheet] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [showGrandEntry, setShowGrandEntry] = useState(true);

  const [micMuted, setMicMuted] = useState(false);
  const [chatText, setChatText] = useState("");
  const [showSeatGrid, setShowSeatGrid] = useState(true);
  const [showEmojis, setShowEmojis] = useState(false);
  const [language, setLanguage] = useState<RoomLanguage>(initialLanguage);
  const [liveStatusLabel, setLiveStatusLabel] = useState("Connecting...");
  const [liveError, setLiveError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    setSeats(makeVoiceSeats(effectiveSeatCount));
  }, [effectiveSeatCount]);

  const firstName = (currentUser.name || "Guest").split(" ")[0];
  const isOnSeat =
    vipSeat.userName === firstName || seats.some((s) => s.userName === firstName);
  const isHostOwner = host.id.startsWith("self_") || host.id.startsWith("room_") || host.name === currentUser.name;
  const voiceRole: LiveKitRole = isHostOwner ? "host" : isOnSeat ? "guest" : "viewer";
  const entryItem = getStoreItem(currentUser.equippedEntryId);

  useEffect(() => {
    let active = true;
    setLiveError(null);
    setLiveStatusLabel("Connecting...");

    const identity = currentUser.uid || `guest_${Math.floor(100000 + Math.random() * 899999)}`;

    livekitManager
      .joinRoom({
        roomName: host.channelName || `voice_${host.id}`,
        identity,
        name: currentUser.name || "Guest",
        role: voiceRole,
        enableVideo: false,
        audioContainer: audioContainerRef.current,
        onMediaWarning: (msg) => {
          if (!active) return;
          setLiveError(msg);
        },
        onDisconnected: () => {
          if (!active) return;
          setLiveStatusLabel("Disconnected");
        },
      })
      .then(() => {
        if (!active) return;
        setLiveStatusLabel("Live started");
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("cancelled") || msg.includes("superseded")) return;
        setLiveStatusLabel("Not connected");
        setLiveError(msg);
        onToast("Voice room could not connect");
      });

    return () => {
      active = false;
      void livekitManager.leaveRoom();
    };
  }, [host.channelName, host.id, voiceRole, currentUser.uid, currentUser.name, retryCount]);

  const spawnHearts = (xPercent = 50, count = 5) => {
    const burst = createHeartBurst(count, xPercent);
    setHearts((prev) => [...prev.slice(-24), ...burst]);
    const ids = new Set(burst.map((h) => h.id));
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1500);
  };

  const handleRoomDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      const rect = e.currentTarget.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      spawnHearts(xPercent, 6);
    }
    lastTapRef.current = now;
  };

  const toggleMic = async () => {
    const next = !micMuted;
    setMicMuted(next);
    await livekitManager.setMicMuted(next);
    onToast(next ? "Microphone muted" : "Microphone live");
  };

  const handleLanguageChange = (lang: RoomLanguage) => {
    setLanguage(lang);
    onSendRoomMessage(LANGUAGE_GREETINGS[lang]);
    onToast(`Room language: ${lang}`);
  };

  const occupySeat = (seatNum: number) => {
    setSeats((prev) =>
      prev.map((seat) =>
        seat.seatNumber === seatNum
          ? {
              ...seat,
              userName: firstName,
              isOccupied: true,
              isMuted: micMuted,
              isSpeaking: !micMuted,
              frameId: currentUser.equippedFrameId,
              portrait: currentUser.portrait,
              avatarUrl: currentUser.photo || currentUser.avatarUrl,
            }
          : seat
      )
    );
  };

  const toggleVipSeat = () => {
    setVipSeat((prev) => {
      if (prev.userName === firstName) {
        onToast("Left VIP seat");
        return {
          ...prev,
          userName: "VIP Seat",
          isOccupied: false,
          isSpeaking: false,
          frameId: undefined,
          portrait: undefined,
          avatarUrl: undefined,
        };
      }
      setShowGrandEntry(true);
      onToast("Joined VIP Seat (mic enabled)");
      return {
        ...prev,
        userName: firstName,
        isOccupied: true,
        isMuted: micMuted,
        isSpeaking: !micMuted,
        frameId: currentUser.equippedFrameId,
        portrait: currentUser.portrait,
        avatarUrl: currentUser.photo || currentUser.avatarUrl,
      };
    });
  };

  const handleRequestSeat = (preferredSeat?: number) => {
    const req: GuestRequest = {
      id: `rreq_${Date.now()}`,
      userId: currentUser.uid || "self",
      userName: currentUser.name || "Guest",
      wantsVideo: false,
      preferredSeat,
      portrait: currentUser.portrait,
      avatarUrl: currentUser.photo || currentUser.avatarUrl,
      timestamp: Date.now(),
    };
    setGuestRequests((prev) => [...prev.filter((r) => r.userId !== req.userId), req]);
    onToast(
      preferredSeat
        ? `Requested Seat ${preferredSeat} — host can accept`
        : "Requested guest seat — host can accept"
    );
  };

  const toggleSeatJoin = (seatNum: number) => {
    const seat = seats.find((s) => s.seatNumber === seatNum);
    if (!seat) return;
    if (seat.userName === firstName) {
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === seatNum
            ? {
                ...s,
                userName: "Empty",
                isOccupied: false,
                isSpeaking: false,
                frameId: undefined,
                portrait: undefined,
                avatarUrl: undefined,
              }
            : s
        )
      );
      onToast(`Left seat ${seatNum}`);
      return;
    }
    if (!isHostOwner && !seat.isOccupied) {
      handleRequestSeat(seatNum);
      return;
    }
    occupySeat(seatNum);
    onToast(`Joined seat ${seatNum} (mic enabled)`);
  };

  const handleAcceptGuest = (req: GuestRequest) => {
    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
    const target =
      (req.preferredSeat && seats.find((s) => s.seatNumber === req.preferredSeat && !s.isOccupied)?.seatNumber) ||
      seats.find((s) => !s.isOccupied)?.seatNumber ||
      1;
    setSeats((prev) =>
      prev.map((s) =>
        s.seatNumber === target
          ? {
              ...s,
              userName: req.userName.split(" ")[0],
              isOccupied: true,
              isMuted: false,
              isSpeaking: true,
              frameId: currentUser.equippedFrameId,
              portrait: req.portrait || currentUser.portrait,
              avatarUrl: req.avatarUrl,
            }
          : s
      )
    );
    setShowRequestsSheet(false);
    onSendRoomMessage(`accepted ${req.userName} on Seat ${target}!`);
    onToast(`${req.userName} is now live on Seat ${target}`);
  };

  const handleDeclineGuest = (req: GuestRequest) => {
    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
    onToast(`Declined ${req.userName}'s seat request`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim()) return;
    onSendRoomMessage(chatText.trim());
    setChatText("");
  };

  const seatGridClass =
    effectiveSeatCount === 4
      ? "grid-cols-2 gap-x-6 gap-y-3 max-w-[260px] mx-auto"
      : effectiveSeatCount === 6
      ? "grid-cols-3 gap-x-3 gap-y-2.5 max-w-[330px] mx-auto"
      : effectiveSeatCount === 16
      ? "grid-cols-4 gap-x-2 gap-y-1.5"
      : "grid-cols-4 gap-x-2 gap-y-2.5";

  const seatSizeClass =
    effectiveSeatCount === 16
      ? "w-[44px] h-[44px]"
      : effectiveSeatCount === 4
      ? "w-[60px] h-[60px]"
      : "w-[52px] h-[52px]";

  return (
    <div
      onClick={handleRoomDoubleTap}
      className="nexo-bg-room h-full flex flex-col text-white overflow-hidden relative"
    >
      {/* Hidden container for remote audio playback */}
      <div ref={audioContainerRef} className="hidden" />
      <FlyingHeartsLayer hearts={hearts} />

      {/* Decorative musical glow icons */}
      <Music className="absolute right-6 bottom-32 w-14 h-14 text-sky-400/20 rotate-12 pointer-events-none" />
      <Music className="absolute left-4 top-28 w-8 h-8 text-pink-400/20 -rotate-12 pointer-events-none" />

      {/* Grand VIP / Guardian / Store Entry Animation */}
      {showGrandEntry && (
        <GrandEntryOverlay
          userName={currentUser.name || "Guest"}
          entryItem={entryItem}
          vipTier={currentUser.vipTier}
          onDone={() => setShowGrandEntry(false)}
        />
      )}

      {/* Top Room Header */}
      <header className="px-3.5 pt-3.5 pb-1.5 flex items-center justify-between gap-2 shrink-0 relative z-20">
        <div className="flex items-center gap-2 bg-black/35 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1 min-w-0">
          <div className={`w-8 h-8 rounded-full overflow-hidden border border-pink-400/70 shrink-0 ${getFrameClass(isHostOwner ? currentUser.equippedFrameId : undefined)}`}>
            <HostPortrait portrait={host.portrait} avatarUrl={host.avatarUrl} alt={host.name} variant="circle" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-bold text-white truncate">{host.roomTitle}</div>
            <div className="text-[10px] text-pink-200/85 truncate flex items-center gap-1">
              <Volume2 className="w-2.5 h-2.5" />
              {liveStatusLabel} · {effectiveSeatCount} seats
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowRequestsSheet(true)}
            aria-label="Seat requests"
            className="relative w-8 h-8 rounded-full bg-black/38 border border-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5 text-pink-300" />
            {guestRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#FF2E93] text-[9px] font-black flex items-center justify-center">
                {guestRequests.length}
              </span>
            )}
          </button>

          {(["Urdu", "Saraiki"] as RoomLanguage[]).map((lang) => (
            <button
              key={lang}
              onClick={() => handleLanguageChange(lang)}
              className={`px-2 py-1 rounded-full text-[9px] font-bold border transition-all cursor-pointer ${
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

      {/* Live Error Banner in Voice Room */}
      {liveError && (
        <div className="mx-3.5 mt-1 mb-1 rounded-2xl bg-[#2A0B4E]/92 backdrop-blur-md border border-rose-400/50 p-2.5 shadow-lg relative z-20 shrink-0">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-snug text-white/90 break-words flex-1">
              {liveError}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="nexo-pink-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-bold text-white cursor-pointer shrink-0"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Host seat + VIP seat side by side */}
      <div className="flex items-center justify-center gap-8 pt-1.5 pb-1 shrink-0 relative z-10">
        {/* Host Seat */}
        <div className="flex flex-col items-center">
          <div className="relative">
            <span className="animate-speak-ring absolute -inset-1 rounded-full border-2 border-[#FF2E93]/80" />
            <div className={`w-[58px] h-[58px] rounded-full overflow-hidden border-2 border-amber-300 shadow-[0_0_24px_rgba(255,46,147,0.55)] ${getFrameClass(isHostOwner ? currentUser.equippedFrameId : undefined)}`}>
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
            <div className={`w-[58px] h-[58px] rounded-full overflow-hidden border-2 border-amber-300 bg-gradient-to-br from-amber-500/30 to-pink-600/30 shadow-[0_0_22px_rgba(251,191,36,0.45)] flex items-center justify-center group-active:scale-95 transition-transform ${getFrameClass(vipSeat.frameId)}`}>
              {vipSeat.isOccupied && vipSeat.portrait ? (
                <HostPortrait portrait={vipSeat.portrait} avatarUrl={vipSeat.avatarUrl} alt={vipSeat.userName} variant="circle" />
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

      {/* Dynamic Guest Seats Grid (4 / 6 / 8 / 16 seats) */}
      {showSeatGrid && (
        <div className={`px-3 py-1.5 grid shrink-0 relative z-10 w-full ${seatGridClass}`}>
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
                  className={`${seatSizeClass} rounded-full overflow-hidden border-2 transition-transform group-active:scale-95 flex items-center justify-center ${
                    seat.isOccupied
                      ? `border-white/45 bg-purple-900/60 ${getFrameClass(seat.frameId)}`
                      : "border-dashed border-white/30 bg-white/8"
                  }`}
                >
                  {seat.isOccupied && seat.portrait ? (
                    <HostPortrait
                      portrait={seat.portrait}
                      avatarUrl={seat.avatarUrl}
                      alt={seat.userName}
                      variant="circle"
                    />
                  ) : (
                    <Mic className={`${effectiveSeatCount === 16 ? "w-4 h-4" : "w-5 h-5"} text-white/45`} />
                  )}
                </div>
                {seat.isMuted && seat.isOccupied && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-black/80 border border-white/30 flex items-center justify-center">
                    <MicOff className="w-2.5 h-2.5 text-pink-400" />
                  </span>
                )}
              </div>
              <span className={`${effectiveSeatCount === 16 ? "text-[9px]" : "text-[10px]"} font-medium text-white/90 mt-0.5 truncate max-w-[66px]`}>
                {seat.isOccupied ? seat.userName : `Seat ${seat.seatNumber}`}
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
                ? "bg-gradient-to-r from-pink-600/80 to-purple-600/80 border border-pink-300/45 text-white font-semibold"
                : msg.isSystem
                ? "bg-black/28 text-white/90"
                : getBubbleClass(msg.bubbleId)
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
        className="px-3 pt-1.5 pb-4 flex items-center gap-1.5 shrink-0 relative z-10"
      >
        <div className="flex-1 h-10 rounded-full bg-white/14 backdrop-blur-md border border-white/20 px-3 flex items-center gap-2 min-w-0">
          <input
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Type..."
            className="w-full bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none min-w-0"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="text-pink-200 hover:text-white cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => spawnHearts(72, 5)}
          aria-label="Send hearts"
          className="w-9 h-9 rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-pink-400 cursor-pointer shrink-0"
        >
          <Heart className="w-4 h-4 fill-pink-400" />
        </button>

        <button
          type="button"
          onClick={() => setShowEmojis((v) => !v)}
          aria-label="Open emoji reactions"
          className="w-9 h-9 rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <Smile className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={toggleMic}
          aria-label="Toggle microphone"
          className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${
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
          className="w-9 h-9 rounded-full bg-white/14 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => onOpenGift(host)}
          aria-label="Send gift"
          className="nexo-pink-btn w-9 h-9 rounded-full flex items-center justify-center text-white border border-white/30 cursor-pointer shrink-0"
        >
          <Gift className="w-4 h-4" />
        </button>
      </form>

      {/* Seat / Guest Requests Bottom Sheet */}
      {showRequestsSheet && (
        <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end animate-fade-in">
          <div className="flex-1" onClick={() => setShowRequestsSheet(false)} />
          <div className="animate-sheet-in w-full rounded-t-[28px] bg-gradient-to-b from-[#5A189A] via-[#3A1173] to-[#24094E] border-t border-white/25 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-extrabold text-white">Voice Seat Requests</h3>
                <p className="text-[10px] text-pink-200/80">
                  Accept listeners onto a seat to publish mic
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRequestsSheet(false)}
                className="w-8 h-8 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!isHostOwner && (
              <button
                type="button"
                onClick={() => handleRequestSeat()}
                className="nexo-pink-btn w-full h-10 rounded-full text-xs font-extrabold text-white cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Request Mic Seat
              </button>
            )}

            {guestRequests.length === 0 ? (
              <div className="nexo-card-glass rounded-2xl p-6 text-center">
                <UserPlus className="w-7 h-7 text-pink-300 mx-auto mb-1.5" />
                <div className="text-xs font-bold text-white">No seat requests yet</div>
                <p className="text-[10px] text-white/65 mt-1">
                  Tap an empty seat or &ldquo;Request Mic Seat&rdquo; to request speaking access.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                {guestRequests.map((req) => (
                  <div
                    key={req.id}
                    className="nexo-card-glass rounded-2xl p-3 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-pink-300 shrink-0">
                      <HostPortrait
                        portrait={req.portrait || currentUser.portrait}
                        avatarUrl={req.avatarUrl}
                        alt={req.userName}
                        variant="circle"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">
                        {req.userName}
                      </div>
                      <div className="text-[10px] text-pink-200">
                        {req.preferredSeat ? `Seat #${req.preferredSeat}` : "Any open seat"} · Mic
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeclineGuest(req)}
                      className="px-2.5 h-8 rounded-full bg-white/12 text-[10px] font-bold text-white/80 cursor-pointer"
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAcceptGuest(req)}
                      className="nexo-pink-btn px-3 h-8 rounded-full text-[10px] font-extrabold text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      Accept
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
