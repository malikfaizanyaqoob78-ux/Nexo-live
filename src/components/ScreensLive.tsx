import { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Gift,
  Send,
  Eye,
  Heart,
  Radio,
  AlertTriangle,
  RotateCcw,
  Swords,
  Crown,
  UserPlus,
  Users,
  Check,
  Clock,
  Share2,
  Smile,
  MoreHorizontal,
  Gem,
  Trash2,
  Copy,
  UserMinus,
  AudioLines,
} from "lucide-react";
import {
  livekitManager,
  type LiveKitRemotePeer,
  type LiveKitRole,
} from "../services/livekitService";
import type {
  GuestRequest,
  HostItem,
  PortraitStyle,
  RoomChatMessage,
  UserProfile,
} from "../types/app";
import { HostPortrait } from "./AvatarArt";
import {
  FlyingHeartsLayer,
  GrandEntryOverlay,
  createHeartBurst,
  getBubbleClass,
  getFrameClass,
  getStoreItem,
  type FloatingHeart,
} from "./LiveEffects";

interface LiveBroadcastScreenProps {
  mode: "go-live" | "video-call";
  host: HostItem;
  currentUser: UserProfile;
  messages: RoomChatMessage[];
  pkScores: { pink: number; blue: number };
  onResetPkScores: () => void;
  onSendMessage: (text: string) => void;
  onOpenGift: (host: HostItem, pkSide?: "pink" | "blue") => void;
  onLiveStatusChange?: (isLive: boolean, roomName: string) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

interface GuestSlotState {
  slotNumber: number; // 1..8
  userId: string;
  userName: string;
  level?: number;
  isMuted: boolean;
  isLocal?: boolean;
  portrait?: PortraitStyle;
  avatarUrl?: string;
}

const PK_DURATION_SECONDS = 180;
const TOTAL_GUEST_SLOTS = 8;

function formatTimer(secs: number): string {
  const m = Math.floor(Math.max(0, secs) / 60);
  const s = Math.max(0, secs) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function RemotePeerVideo({ peer }: { peer: LiveKitRemotePeer }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    const track = peer.videoTrack;
    if (!el || !track || !peer.hasVideo) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [peer.videoTrack, peer.hasVideo]);

  if (!peer.hasVideo || !peer.videoTrack) return null;
  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}

export function LiveBroadcastScreen({
  mode,
  host,
  currentUser,
  messages,
  pkScores,
  onResetPkScores,
  onSendMessage,
  onOpenGift,
  onLiveStatusChange,
  onClose,
  onToast,
}: LiveBroadcastScreenProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoContainerRef = useRef<HTMLDivElement | null>(null);
  const audioContainerRef = useRef<HTMLDivElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [pkActive, setPkActive] = useState(false);
  const [pkSecondsLeft, setPkSecondsLeft] = useState(PK_DURATION_SECONDS);
  const [pkEnded, setPkEnded] = useState(false);

  const [guestSlots, setGuestSlots] = useState<GuestSlotState[]>([]);
  const [guestAcceptedSlot, setGuestAcceptedSlot] = useState<number | null>(null);
  const [guestRequested, setGuestRequested] = useState(false);
  const [targetSlotForSheet, setTargetSlotForSheet] = useState<number | null>(null);
  const [guestRequests, setGuestRequests] = useState<GuestRequest[]>([]);
  const [showRequestsSheet, setShowRequestsSheet] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const [remotePeers, setRemotePeers] = useState<LiveKitRemotePeer[]>([]);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [showGrandEntry, setShowGrandEntry] = useState(
    Boolean(currentUser.equippedEntryId || currentUser.vipTier > 0)
  );

  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [statusText, setStatusText] = useState("Connecting...");
  const [isConnected, setIsConnected] = useState(false);
  const [hasLocalVideo, setHasLocalVideo] = useState(false);
  const [remoteVideoCount, setRemoteVideoCount] = useState(0);
  const [viewerCount, setViewerCount] = useState(host.viewers || 1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [draft, setDraft] = useState("");
  const [likes, setLikes] = useState(host.likes || 0);
  const [giftCount, setGiftCount] = useState(0);

  const isOwnerGoLive = mode === "go-live";
  const isGuestOnStage = guestAcceptedSlot !== null;
  const roomName = isOwnerGoLive
    ? `live_${currentUser.nexoId || currentUser.uid || "host"}`
    : host.channelName || `live_${host.id}`;

  const effectiveRole: LiveKitRole = pkActive
    ? "pk"
    : isOwnerGoLive
    ? "host"
    : isGuestOnStage
    ? "guest"
    : "viewer";

  const canToggleMicCam =
    effectiveRole === "host" || effectiveRole === "pk" || effectiveRole === "guest";

  const entryItem = getStoreItem(currentUser.equippedEntryId);
  const currentUserId = currentUser.uid || "self";

  // Count gift messages sent during this live session
  useEffect(() => {
    const c = messages.filter((m) => m.isGift).length;
    setGiftCount(c);
  }, [messages]);

  // PK Countdown timer
  useEffect(() => {
    if (!pkActive || pkEnded) return;
    const timer = window.setInterval(() => {
      setPkSecondsLeft((prev) => {
        if (prev <= 1) {
          setPkEnded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pkActive, pkEnded]);

  useEffect(() => {
    let mounted = true;
    setErrorMsg(null);
    setStatusText("Connecting...");
    setIsConnected(false);
    setHasLocalVideo(false);
    setRemoteVideoCount(0);

    const identity = currentUser.uid || `user_${Math.floor(100000 + Math.random() * 899999)}`;

    livekitManager
      .joinRoom({
        roomName,
        identity,
        name: currentUser.name || "NEXO User",
        role: effectiveRole,
        enableVideo: canToggleMicCam,
        localVideoEl: localVideoRef.current,
        remoteVideoContainer: pkActive ? remoteVideoContainerRef.current : null,
        audioContainer: audioContainerRef.current,
        onRemoteVideoCountChange: (count) => {
          if (!mounted) return;
          setRemoteVideoCount(count);
        },
        onRemotePeersChange: (peers) => {
          if (!mounted) return;
          setRemotePeers(peers);
        },
        onParticipantCountChange: (count) => {
          if (!mounted) return;
          setViewerCount(count);
        },
        onMediaWarning: (msg) => {
          if (!mounted) return;
          setErrorMsg(msg);
        },
        onDisconnected: () => {
          if (!mounted) return;
          setIsConnected(false);
          setStatusText("Disconnected");
        },
      })
      .then((res) => {
        if (!mounted) return;
        setIsConnected(true);
        setHasLocalVideo(res.hasLocalVideo);
        setViewerCount(res.participantCount);
        setStatusText("Live started");
        if (effectiveRole === "host" || effectiveRole === "pk") {
          onLiveStatusChange?.(true, roomName);
        }
        onToast("Live started");
      })
      .catch((err: unknown) => {
        if (!mounted) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("cancelled") || msg.includes("superseded")) return;
        setIsConnected(false);
        setStatusText("Not connected");
        setErrorMsg(msg);
        onToast("Live could not start — check error on screen");
      });

    return () => {
      mounted = false;
      if (isOwnerGoLive) {
        onLiveStatusChange?.(false, roomName);
      }
      void livekitManager.leaveRoom();
    };
  }, [
    roomName,
    effectiveRole,
    canToggleMicCam,
    pkActive,
    currentUser.uid,
    currentUser.name,
    retryCount,
  ]);

  // Build the 8 right-side guest boxes (2 cols × 4 rows) strictly from real accepted guests & real remote LiveKit peers
  const resolvedSlots = useMemo(() => {
    const map = new Map<number, GuestSlotState>();
    for (const s of guestSlots) {
      map.set(s.slotNumber, s);
    }

    // Place any connected real remote LiveKit peers who publish media into next open slots
    const usedIds = new Set(Array.from(map.values()).map((s) => s.userId));
    usedIds.add(currentUserId);
    for (const peer of remotePeers) {
      if (usedIds.has(peer.identity)) continue;
      if (!isOwnerGoLive && peer.identity === host.id) continue;
      if (!peer.hasVideo && peer.isMuted) continue;
      let freeSlot = -1;
      for (let i = 1; i <= TOTAL_GUEST_SLOTS; i++) {
        if (!map.has(i)) {
          freeSlot = i;
          break;
        }
      }
      if (freeSlot === -1) break;
      map.set(freeSlot, {
        slotNumber: freeSlot,
        userId: peer.identity,
        userName: peer.name || "Guest",
        isMuted: peer.isMuted,
      });
      usedIds.add(peer.identity);
    }

    return Array.from({ length: TOTAL_GUEST_SLOTS }, (_, idx) => {
      const slotNumber = idx + 1;
      return map.get(slotNumber) || null;
    });
  }, [guestSlots, remotePeers, currentUserId, isOwnerGoLive, host.id]);

  const occupiedGuests = resolvedSlots.filter((s): s is GuestSlotState => s !== null);

  // Pick a remote peer for viewer's big Host box when watching
  const hostRemotePeer = !isOwnerGoLive ? remotePeers[0] || null : null;

  const findNextEmptySlot = (preferred?: number | null): number | null => {
    if (preferred && preferred >= 1 && preferred <= TOTAL_GUEST_SLOTS) {
      if (!resolvedSlots[preferred - 1]) return preferred;
    }
    for (let i = 0; i < TOTAL_GUEST_SLOTS; i++) {
      if (!resolvedSlots[i]) return i + 1;
    }
    return null;
  };

  const spawnHearts = (xPercent = 82, count = 5) => {
    const burst = createHeartBurst(count, xPercent);
    setHearts((prev) => [...prev.slice(-24), ...burst]);
    setLikes((l) => l + 1);
    const ids = new Set(burst.map((h) => h.id));
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1500);
  };

  const handleStageTap = (e: React.MouseEvent<HTMLDivElement>) => {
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
    if (guestAcceptedSlot !== null) {
      setGuestSlots((prev) =>
        prev.map((s) => (s.slotNumber === guestAcceptedSlot ? { ...s, isMuted: next } : s))
      );
    }
    await livekitManager.setMicMuted(next);
  };

  const toggleCam = async () => {
    const next = !camOff;
    setCamOff(next);
    await livekitManager.setCameraOff(next);
  };

  const toggleGuestSlotMute = (slotNumber: number) => {
    const slot = resolvedSlots[slotNumber - 1];
    if (!slot) return;
    if (slot.isLocal) {
      void toggleMic();
      return;
    }
    if (!isOwnerGoLive) return;
    const nextMuted = !slot.isMuted;
    setGuestSlots((prev) => {
      const exists = prev.some((s) => s.slotNumber === slotNumber);
      if (exists) {
        return prev.map((s) => (s.slotNumber === slotNumber ? { ...s, isMuted: nextMuted } : s));
      }
      return [...prev, { ...slot, isMuted: nextMuted }];
    });
    onToast(`${slot.userName} ${nextMuted ? "muted" : "unmuted"}`);
  };

  const handleRemoveGuest = (slotNumber: number) => {
    const slot = resolvedSlots[slotNumber - 1];
    if (!slot) return;
    setGuestSlots((prev) => prev.filter((s) => s.slotNumber !== slotNumber));
    if (slot.isLocal || guestAcceptedSlot === slotNumber) {
      setGuestAcceptedSlot(null);
      setGuestRequested(false);
    }
    onSendMessage(`removed ${slot.userName} from guest seat #${slotNumber}`);
    onToast(`Removed ${slot.userName} from guest box`);
  };

  const handleRequestGuest = (preferredSlot?: number | null) => {
    if (isGuestOnStage && guestAcceptedSlot !== null) {
      handleRemoveGuest(guestAcceptedSlot);
      return;
    }
    if (guestRequested) {
      setGuestRequested(false);
      setGuestRequests((prev) => prev.filter((r) => r.userId !== currentUserId));
      onToast("Guest request cancelled");
      return;
    }
    const req: GuestRequest = {
      id: `greq_${Date.now()}`,
      userId: currentUserId,
      userName: currentUser.name || "Guest",
      wantsVideo: true,
      preferredSeat: preferredSlot || targetSlotForSheet || undefined,
      portrait: currentUser.portrait,
      avatarUrl: currentUser.photo || currentUser.avatarUrl,
      timestamp: Date.now(),
    };
    setGuestRequested(true);
    setGuestRequests((prev) => [...prev.filter((r) => r.userId !== req.userId), req]);
    setShowRequestsSheet(false);
    onToast("Guest seat requested — waiting for host to accept");
  };

  const handleAcceptGuest = (req: GuestRequest) => {
    const slotNum = findNextEmptySlot(req.preferredSeat ?? targetSlotForSheet);
    if (!slotNum) {
      onToast("All 8 guest boxes are full. Remove a guest first.");
      return;
    }
    const isSelf = req.userId === currentUserId;
    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
    setGuestSlots((prev) => [
      ...prev.filter((s) => s.slotNumber !== slotNum && s.userId !== req.userId),
      {
        slotNumber: slotNum,
        userId: req.userId,
        userName: req.userName,
        isMuted: false,
        isLocal: isSelf,
        portrait: req.portrait,
        avatarUrl: req.avatarUrl,
      },
    ]);
    if (isSelf) {
      setGuestRequested(false);
      setGuestAcceptedSlot(slotNum);
    }
    setTargetSlotForSheet(null);
    setShowRequestsSheet(false);
    onSendMessage(`accepted ${req.userName} into Guest Seat #${slotNum}!`);
    onToast(`${req.userName} joined Guest Box #${slotNum} (camera & mic live)`);
  };

  const handleDeclineGuest = (req: GuestRequest) => {
    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
    if (req.userId === currentUserId) {
      setGuestRequested(false);
    }
    onToast(`Rejected ${req.userName}'s guest request`);
  };

  const handleShareRoom = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
      roomName
    )}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    onToast("Live room invite link copied!");
  };

  const togglePkBattle = () => {
    const next = !pkActive;
    setPkActive(next);
    setShowMoreMenu(false);
    if (next) {
      onResetPkScores();
      setPkSecondsLeft(PK_DURATION_SECONDS);
      setPkEnded(false);
      onToast("PK Battle started!");
    } else {
      setPkEnded(false);
      onToast("Returned to Multi-Guest view");
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft("");
  };

  const latestGiftMsg = [...messages].reverse().find((m) => m.isGift);
  const totalPk = Math.max(1, pkScores.pink + pkScores.blue);
  const pinkPct =
    pkScores.pink === 0 && pkScores.blue === 0
      ? 50
      : Math.min(92, Math.max(8, Math.round((pkScores.pink / totalPk) * 100)));
  const winner =
    pkScores.pink > pkScores.blue
      ? "pink"
      : pkScores.blue > pkScores.pink
      ? "blue"
      : "draw";

  const hostDisplayName = isOwnerGoLive ? currentUser.name || "Host" : host.name || "Host";
  const hostDisplayLevel = isOwnerGoLive ? currentUser.level || 1 : host.level || 1;
  const hostDisplayAvatar = isOwnerGoLive
    ? currentUser.photo || currentUser.avatarUrl
    : host.avatarUrl;
  const hostDisplayPortrait = isOwnerGoLive ? currentUser.portrait : host.portrait;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_25%_0%,#5B1696_0%,#24094E_48%,#13032B_100%)] text-white flex flex-col">
      {/* Hidden container for remote audio tracks */}
      <div ref={audioContainerRef} className="hidden" />

      {/* Flying Hearts Layer */}
      <FlyingHeartsLayer hearts={hearts} />

      {/* Grand VIP / Guardian Entry Animation */}
      {showGrandEntry && (
        <GrandEntryOverlay
          userName={currentUser.name || "Guest"}
          entryItem={entryItem}
          vipTier={currentUser.vipTier}
          onDone={() => setShowGrandEntry(false)}
        />
      )}

      {/* Top Header matching attached design picture */}
      <header className="relative z-20 px-3 pt-3 pb-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-[10px] overflow-hidden border border-pink-300/45 shadow-[0_0_16px_rgba(255,46,147,0.5)] shrink-0">
            <img
              src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
              alt="NEXO Live"
              className="w-full h-full object-cover scale-[1.18]"
            />
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[15px] font-black tracking-tight leading-none whitespace-nowrap">
              NEXO <span className="text-[#FF5CA8] italic font-bold">Live</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-[#FF2E93] text-[9px] font-black tracking-wide shadow-md shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              LIVE
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={togglePkBattle}
            aria-label="PK Battle"
            className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer ${
              pkActive
                ? "nexo-pink-btn border-amber-300"
                : "bg-gradient-to-br from-purple-600/80 to-pink-500/75 border-white/25"
            }`}
          >
            <Gem className="w-4 h-4 text-white" />
          </button>
          <button
            type="button"
            onClick={handleShareRoom}
            aria-label="Share live"
            className="w-8 h-8 rounded-full bg-white/12 border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live"
            className="w-8 h-8 rounded-full bg-white/12 border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Viewer count & live connection status row */}
      <div className="relative z-20 px-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-black/42 border border-white/15 text-[10px] font-bold tabular-nums">
            <Eye className="w-3 h-3 text-pink-300" />
            {viewerCount}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/12 text-[9px] font-semibold text-pink-100">
            <Radio
              className={`w-2.5 h-2.5 ${
                isConnected ? "text-emerald-400" : errorMsg ? "text-amber-300" : "text-[#FF2E93]"
              }`}
            />
            {statusText}
          </span>
        </div>
        {!isOwnerGoLive && (
          <button
            type="button"
            onClick={() => {
              setTargetSlotForSheet(null);
              setShowRequestsSheet(true);
            }}
            className="text-[10px] font-bold text-pink-200 hover:text-white cursor-pointer"
          >
            {isGuestOnStage ? `On Seat #${guestAcceptedSlot}` : "Tap + to join"}
          </button>
        )}
      </div>

      {/* Clear Error Banner if LiveKit failed */}
      {errorMsg && (
        <div className="relative z-20 mx-3 mb-2 rounded-2xl bg-[#2A0B4E]/95 border border-rose-400/55 px-3 py-2 shadow-lg shrink-0">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
            <p className="text-[10px] leading-snug text-white/90 break-words flex-1">
              {errorMsg}
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="nexo-pink-btn px-2 py-0.5 rounded-full text-[9px] font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* PK Battle Header Bar (when PK active) */}
      {pkActive && (
        <div className="relative z-20 px-3 mb-2 space-y-1 shrink-0 animate-fade-in">
          <div className="flex items-center justify-center">
            <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-black/65 border border-amber-300/60 text-[10px] font-black text-amber-200 tabular-nums">
              <Clock className="w-3 h-3 text-amber-300" />
              {pkEnded ? "ROUND ENDED" : `PK ${formatTimer(pkSecondsLeft)}`}
            </span>
          </div>
          <div className="relative h-5 w-full rounded-full overflow-hidden border border-white/30 bg-[#1B1142] flex">
            <div
              className="h-full bg-gradient-to-r from-[#FF2E93] to-[#FF5CA8] flex items-center pl-2 text-[9px] font-black tabular-nums transition-all duration-500"
              style={{ width: `${pinkPct}%` }}
            >
              {pkScores.pink.toLocaleString()}
            </div>
            <div className="h-full bg-gradient-to-l from-sky-500 to-blue-600 flex items-center justify-end pr-2 text-[9px] font-black tabular-nums transition-all duration-500 flex-1">
              {pkScores.blue.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* MAIN STAGE */}
      <div
        onClick={handleStageTap}
        className="relative z-10 px-2.5 shrink-0"
      >
        {pkActive ? (
          /* Split-screen PK Battle layout */
          <div className="relative grid grid-cols-2 gap-1 h-[380px] rounded-2xl overflow-hidden border border-pink-400/50 bg-black/40">
            <div className="relative w-full h-full overflow-hidden bg-[#240A4A]">
              <HostPortrait
                portrait={currentUser.portrait}
                avatarUrl={currentUser.photo || currentUser.avatarUrl}
                alt={currentUser.name || "Host"}
              />
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`absolute inset-0 w-full h-full object-cover ${
                  hasLocalVideo && !camOff ? "opacity-100" : "opacity-0"
                }`}
              />
              {pkEnded && winner === "pink" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                  <Crown className="w-10 h-10 text-amber-300 animate-crown-pop" />
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#24094E] text-[10px] font-black">
                    WINNER
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGift(host, "pink");
                }}
                className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-[#FF2E93]/90 text-[9px] font-extrabold cursor-pointer"
              >
                + Gift Pink
              </button>
            </div>

            <div className="relative w-full h-full overflow-hidden bg-[#1A0638]">
              <HostPortrait
                portrait={host.portrait}
                avatarUrl={host.avatarUrl}
                alt={host.name || "Opponent"}
              />
              <div
                ref={remoteVideoContainerRef}
                className={`absolute inset-0 ${
                  remoteVideoCount > 0 ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
              {pkEnded && winner === "blue" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35">
                  <Crown className="w-10 h-10 text-amber-300 animate-crown-pop" />
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#24094E] text-[10px] font-black">
                    WINNER
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGift(host, "blue");
                }}
                className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-sky-500/90 text-[9px] font-extrabold cursor-pointer"
              >
                + Gift Blue
              </button>
            </div>

            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-gradient-to-br from-[#FF2E93] via-purple-600 to-sky-500 border-2 border-amber-300 flex items-center justify-center text-xs font-black shadow-2xl animate-pulse-glow">
              VS
            </div>
          </div>
        ) : (
          /* EXACT MULTI-GUEST LAYOUT: Left big tall Host box + Right 8 small guest boxes (2 cols × 4 rows) */
          <div className="grid grid-cols-2 gap-1.5 h-[396px]">
            {/* LEFT: Big Tall HOST Video Box */}
            <div
              className={`relative h-full rounded-2xl overflow-hidden bg-[#270A54] border border-[#FF5CA8]/50 shadow-[0_0_24px_rgba(255,46,147,0.25)] ${getFrameClass(
                isOwnerGoLive ? currentUser.equippedFrameId : undefined
              )}`}
            >
              <HostPortrait
                portrait={hostDisplayPortrait}
                avatarUrl={hostDisplayAvatar}
                alt={hostDisplayName}
              />
              {isOwnerGoLive ? (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className={`absolute inset-0 w-full h-full object-cover ${
                    hasLocalVideo && !camOff ? "opacity-100" : "opacity-0"
                  }`}
                />
              ) : (
                hostRemotePeer && <RemotePeerVideo peer={hostRemotePeer} />
              )}

              {/* Subtle bottom scrim for pills */}
              <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent pointer-events-none" />

              {/* Top-left HOST badge + name + level */}
              <div className="absolute top-2 left-2 flex flex-col items-start gap-1 max-w-[78%]">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-[#FF2E93] to-[#9333EA] text-[9px] font-black tracking-wide shadow-md">
                  <Crown className="w-2.5 h-2.5 text-amber-200 fill-amber-200" />
                  HOST
                </span>
                <div className="inline-flex items-center gap-1 pl-0.5 pr-2 py-0.5 rounded-full bg-black/48 backdrop-blur-sm border border-white/15 max-w-full">
                  <div className="w-4 h-4 rounded-full overflow-hidden border border-pink-300 shrink-0">
                    <HostPortrait
                      portrait={hostDisplayPortrait}
                      avatarUrl={hostDisplayAvatar}
                      alt={hostDisplayName}
                      variant="circle"
                    />
                  </div>
                  <span className="text-[9px] font-bold truncate">
                    {hostDisplayName} • Host
                  </span>
                </div>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#3A1173]/85 border border-pink-300/35 text-[8px] font-extrabold text-pink-100 tabular-nums">
                  <Gem className="w-2.5 h-2.5 text-pink-300" />
                  Lv. {hostDisplayLevel}
                </span>
              </div>

              {/* Top-right Likes pill */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  spawnHearts(30, 4);
                }}
                className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/48 backdrop-blur-sm border border-white/15 text-[9px] font-bold tabular-nums cursor-pointer"
              >
                <Heart className="w-2.5 h-2.5 text-[#FF5CA8] fill-[#FF5CA8]" />
                {likes}
              </button>

              {/* Bottom-left Audio wave / mic status */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (isOwnerGoLive) void toggleMic();
                }}
                aria-label="Host microphone"
                className="absolute bottom-2 left-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur-sm border border-white/20 flex items-center justify-center cursor-pointer"
              >
                {isOwnerGoLive && micMuted ? (
                  <MicOff className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <AudioLines className="w-3.5 h-3.5 text-white" />
                )}
              </button>

              {/* Bottom-right Gift counter pill */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGift(host);
                }}
                className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r from-[#FF2E93]/90 to-[#A855F7]/90 border border-white/30 text-[9px] font-black shadow-lg cursor-pointer tabular-nums"
              >
                <Gift className="w-3 h-3 text-amber-200" />
                x{giftCount}
              </button>
            </div>

            {/* RIGHT: 8 Small Guest Boxes in 2 Columns × 4 Rows */}
            <div className="grid grid-cols-2 grid-rows-4 gap-1.5 h-full">
              {resolvedSlots.map((slot, idx) => {
                const slotNum = idx + 1;
                if (!slot) {
                  return (
                    <button
                      type="button"
                      key={`empty_${slotNum}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setTargetSlotForSheet(slotNum);
                        setShowRequestsSheet(true);
                      }}
                      className="rounded-xl border border-dashed border-[#A855F7]/60 bg-[#250A52]/65 hover:bg-[#381373]/75 flex flex-col items-center justify-center p-1 text-center cursor-pointer transition-colors"
                    >
                      <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#FF2E93] to-[#7C3AED] border border-white/40 flex items-center justify-center text-white text-sm font-black leading-none shadow-[0_0_12px_rgba(255,46,147,0.55)] mb-0.5">
                        +
                      </span>
                      <span className="text-[9px] font-extrabold text-white leading-tight">
                        Invite
                      </span>
                      <span className="text-[7px] text-purple-200/75 leading-tight truncate max-w-full">
                        Tap to add guest
                      </span>
                    </button>
                  );
                }

                const matchingPeer = !slot.isLocal
                  ? remotePeers.find((p) => p.identity === slot.userId)
                  : null;

                return (
                  <div
                    key={`slot_${slotNum}`}
                    className={`relative rounded-xl overflow-hidden bg-[#240A4A] border ${
                      slot.isLocal
                        ? "border-[#FF5CA8] shadow-[0_0_12px_rgba(255,46,147,0.35)]"
                        : "border-white/20"
                    }`}
                  >
                    <HostPortrait
                      portrait={slot.portrait || currentUser.portrait}
                      avatarUrl={slot.avatarUrl}
                      alt={slot.userName}
                    />
                    {slot.isLocal && !isOwnerGoLive ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className={`absolute inset-0 w-full h-full object-cover ${
                          hasLocalVideo && !camOff ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    ) : (
                      matchingPeer && <RemotePeerVideo peer={matchingPeer} />
                    )}

                    <div className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-black/75 to-transparent pointer-events-none" />

                    {/* Host Remove Guest button */}
                    {(isOwnerGoLive || slot.isLocal) && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveGuest(slotNum);
                        }}
                        aria-label={`Remove ${slot.userName}`}
                        className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/60 hover:bg-rose-600/90 border border-white/25 flex items-center justify-center text-white cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    )}

                    {/* Bottom-left Guest name */}
                    <div className="absolute bottom-1 left-1 right-6 flex items-center gap-1 min-w-0">
                      <span className="px-1.5 py-0.5 rounded-full bg-black/55 backdrop-blur-sm text-[8px] font-bold text-white truncate max-w-full">
                        {slot.userName.split(" ")[0]}
                      </span>
                    </div>

                    {/* Bottom-right Mic mute toggle */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleGuestSlotMute(slotNum);
                      }}
                      aria-label={`Toggle mic for ${slot.userName}`}
                      className={`absolute bottom-1 right-1 w-4.5 h-4.5 rounded-full flex items-center justify-center border cursor-pointer ${
                        slot.isMuted
                          ? "bg-rose-500/80 border-rose-200/60"
                          : "bg-purple-600/80 border-white/30"
                      }`}
                    >
                      {slot.isMuted ? (
                        <MicOff className="w-2.5 h-2.5 text-white" />
                      ) : (
                        <Mic className="w-2.5 h-2.5 text-white" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Live Gift Highlight Ticker + Chat Feed */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-end px-3 pt-2 pb-1.5 overflow-hidden">
        {latestGiftMsg && (
          <div className="self-start mb-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#FF2E93]/75 via-[#9333EA]/75 to-[#4C1D95]/75 border border-pink-200/40 text-[10px] font-bold text-white inline-flex items-center gap-1.5 max-w-full truncate shadow-md shrink-0">
            <Gift className="w-3 h-3 text-amber-200 shrink-0" />
            <span className="truncate">
              {latestGiftMsg.sender} {latestGiftMsg.text}
            </span>
          </div>
        )}

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar space-y-1.5 pr-8">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`self-start inline-block rounded-2xl px-2.5 py-1 backdrop-blur-sm text-[11px] max-w-full break-words ${
                m.isGift
                  ? "bg-gradient-to-r from-pink-600/80 to-purple-600/80 border border-pink-300/45 text-white font-semibold"
                  : getBubbleClass(m.bubbleId)
              }`}
            >
              <span className="font-bold text-pink-200 mr-1.5">{m.sender}:</span>
              {m.text}
            </div>
          ))}
        </div>

        {/* Right edge heart counter */}
        <button
          type="button"
          onClick={() => spawnHearts(84, 5)}
          className="absolute right-3 bottom-3 flex flex-col items-center gap-0.5 cursor-pointer"
          aria-label="Send heart"
        >
          <Heart className="w-5 h-5 text-[#FF2E93] fill-[#FF2E93] drop-shadow-[0_0_10px_rgba(255,46,147,0.8)]" />
          <span className="text-[9px] font-bold text-white/90 tabular-nums">{likes}</span>
        </button>
      </div>

      {/* Chat Input Bar */}
      <form onSubmit={handleSend} className="relative z-20 px-3 pb-2 flex items-center gap-2 shrink-0">
        <div className="flex-1 h-9 rounded-full bg-white/10 backdrop-blur-md border border-white/18 px-3 flex items-center gap-2 min-w-0">
          <Smile className="w-4 h-4 text-white/65 shrink-0" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Say something..."
            className="w-full bg-transparent text-[11px] text-white placeholder:text-white/55 focus:outline-none min-w-0"
          />
        </div>
        <button
          type="submit"
          aria-label="Send message"
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF2E93] to-[#7C3AED] flex items-center justify-center shadow-md cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </form>

      {/* Bottom Controls Row EXACTLY like reference picture */}
      <div className="relative z-20 px-3 pb-3.5 flex items-center justify-between gap-2 shrink-0">
        {/* Guests People button with notification badge */}
        <button
          type="button"
          onClick={() => {
            setTargetSlotForSheet(null);
            setShowRequestsSheet(true);
          }}
          className="relative flex flex-col items-center justify-center shrink-0 cursor-pointer"
          aria-label="Guests"
        >
          <span className="relative w-10 h-10 rounded-full bg-white/12 border border-pink-300/45 flex items-center justify-center">
            <Users className="w-4.5 h-4.5 text-white" />
            {(guestRequests.length > 0 || occupiedGuests.length > 0) && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#FF2E93] border border-white/60 text-[9px] font-black text-white flex items-center justify-center tabular-nums">
                {guestRequests.length > 0 ? guestRequests.length : occupiedGuests.length}
              </span>
            )}
          </span>
          <span className="text-[9px] font-bold text-white/90 mt-0.5 leading-none">Guests</span>
        </button>

        {/* Prominent Pink Mute / Unmute Toggle Switch (or Request Seat for viewers) */}
        {canToggleMicCam ? (
          <button
            type="button"
            onClick={toggleMic}
            aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
            className={`flex-1 max-w-[148px] h-10 rounded-full px-3 flex items-center justify-between gap-2 border cursor-pointer transition-all shadow-lg ${
              micMuted
                ? "bg-gradient-to-r from-[#A21CAF]/90 to-[#FF2E93]/90 border-pink-200/70"
                : "bg-gradient-to-r from-[#6D28D9]/85 to-[#9333EA]/85 border-purple-200/45"
            }`}
          >
            <span className="flex items-center gap-1.5 min-w-0">
              {micMuted ? (
                <MicOff className="w-4 h-4 text-white shrink-0" />
              ) : (
                <Mic className="w-4 h-4 text-white shrink-0" />
              )}
              <span className="text-[11px] font-extrabold text-white truncate">
                {micMuted ? "Muted" : "Mic On"}
              </span>
            </span>
            <span
              className={`w-7 h-4 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                micMuted ? "bg-white/30 justify-end" : "bg-emerald-400/80 justify-start"
              }`}
            >
              <span className="w-3 h-3 rounded-full bg-white shadow-sm" />
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleRequestGuest()}
            className={`flex-1 max-w-[148px] h-10 rounded-full px-3 flex items-center justify-center gap-1.5 border text-[11px] font-extrabold cursor-pointer ${
              guestRequested
                ? "bg-amber-500/40 border-amber-300/65 text-amber-100"
                : "nexo-pink-btn border-pink-200/60 text-white"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            {guestRequested ? "Requested" : "Join Guest"}
          </button>
        )}

        {/* Right icon trio: Gift, Heart, More (Cam / PK) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenGift(host, pkActive ? "pink" : undefined)}
            aria-label="Open gift box"
            className="relative w-10 h-10 rounded-full bg-white/12 border border-white/25 flex items-center justify-center cursor-pointer"
          >
            <Gift className="w-4.5 h-4.5 text-[#FF5CA8]" />
            <span className="w-2 h-2 rounded-full bg-[#FF2E93] absolute top-1.5 right-1.5" />
          </button>

          <button
            type="button"
            onClick={() => spawnHearts(80, 5)}
            aria-label="Send flying hearts"
            className="w-10 h-10 rounded-full bg-white/12 border border-white/25 flex items-center justify-center cursor-pointer"
          >
            <Heart className="w-4.5 h-4.5 text-[#FF5CA8] fill-[#FF5CA8]" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMoreMenu((v) => !v)}
              aria-label="More live options"
              className="w-10 h-10 rounded-full bg-white/12 border border-white/25 flex items-center justify-center cursor-pointer"
            >
              <MoreHorizontal className="w-4.5 h-4.5 text-white" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 bottom-12 w-44 rounded-2xl bg-[#2A0B52]/96 backdrop-blur-md border border-white/20 p-1.5 shadow-2xl space-y-1 z-30">
                {canToggleMicCam && (
                  <button
                    type="button"
                    onClick={() => {
                      void toggleCam();
                      setShowMoreMenu(false);
                    }}
                    className="w-full px-3 py-2 rounded-xl text-left text-[11px] font-bold hover:bg-white/12 flex items-center gap-2 cursor-pointer"
                  >
                    {camOff ? (
                      <VideoOff className="w-3.5 h-3.5 text-rose-300" />
                    ) : (
                      <Video className="w-3.5 h-3.5 text-pink-300" />
                    )}
                    {camOff ? "Turn Camera On" : "Turn Camera Off"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={togglePkBattle}
                  className="w-full px-3 py-2 rounded-xl text-left text-[11px] font-bold hover:bg-white/12 flex items-center gap-2 cursor-pointer"
                >
                  <Swords className="w-3.5 h-3.5 text-amber-300" />
                  {pkActive ? "Exit PK Battle" : "Start PK Battle"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleShareRoom();
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-[11px] font-bold hover:bg-white/12 flex items-center gap-2 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-sky-300" />
                  Copy Invite Link
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Guests & Requests Bottom Sheet */}
      {showRequestsSheet && (
        <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end animate-fade-in">
          <div className="flex-1" onClick={() => setShowRequestsSheet(false)} />
          <div className="animate-sheet-in w-full max-h-[78dvh] overflow-y-auto no-scrollbar rounded-t-[28px] bg-gradient-to-b from-[#5A189A] via-[#3A1173] to-[#24094E] border-t border-white/25 p-5 space-y-4">
            <div className="w-10 h-1 rounded-full bg-white/30 mx-auto -mt-1" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[15px] font-extrabold text-white">
                  {targetSlotForSheet
                    ? `Invite Guest · Seat #${targetSlotForSheet}`
                    : `Guests & Requests (${occupiedGuests.length}/8)`}
                </h3>
                <p className="text-[10px] text-pink-200/80">
                  Accept viewers to join small guest boxes with camera &amp; mic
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

            {/* Viewer self-request action */}
            {!isOwnerGoLive && (
              <button
                type="button"
                onClick={() => handleRequestGuest(targetSlotForSheet)}
                className={`w-full h-11 rounded-full text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer ${
                  isGuestOnStage
                    ? "bg-rose-500/35 border border-rose-300/60 text-rose-100"
                    : "nexo-pink-btn text-white"
                }`}
              >
                {isGuestOnStage ? (
                  <>
                    <UserMinus className="w-4 h-4" />
                    Leave Guest Seat #{guestAcceptedSlot}
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    {guestRequested
                      ? "Cancel Guest Request"
                      : targetSlotForSheet
                      ? `Request Guest Seat #${targetSlotForSheet}`
                      : "Request Guest Seat"}
                  </>
                )}
              </button>
            )}

            {/* Pending Guest Requests (Accept / Reject) */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-pink-200 uppercase tracking-wide">
                Pending Requests ({guestRequests.length})
              </div>
              {guestRequests.length === 0 ? (
                <div className="nexo-card-glass rounded-2xl p-4 text-center space-y-2">
                  <UserPlus className="w-6 h-6 text-pink-300 mx-auto" />
                  <div className="text-xs font-bold text-white">No pending guest requests</div>
                  <p className="text-[10px] text-white/65">
                    Share the room link so viewers can join and request a guest box.
                  </p>
                  <button
                    type="button"
                    onClick={handleShareRoom}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/14 border border-white/20 text-[10px] font-bold text-white cursor-pointer"
                  >
                    <Copy className="w-3 h-3 text-pink-300" />
                    Copy Invite Link
                  </button>
                </div>
              ) : (
                guestRequests.map((req) => (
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
                        Requests camera &amp; mic
                        {req.preferredSeat ? ` · Seat #${req.preferredSeat}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeclineGuest(req)}
                      className="px-2.5 h-8 rounded-full bg-white/12 text-[10px] font-bold text-white/85 cursor-pointer"
                    >
                      Reject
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
                ))
              )}
            </div>

            {/* Active Guests on Stage (Mute / Remove) */}
            {occupiedGuests.length > 0 && (
              <div className="space-y-2">
                <div className="text-[11px] font-bold text-pink-200 uppercase tracking-wide">
                  On Stage Guests ({occupiedGuests.length}/8)
                </div>
                {occupiedGuests.map((guest) => (
                  <div
                    key={`manage_${guest.slotNumber}`}
                    className="nexo-card-glass rounded-2xl p-2.5 flex items-center gap-2.5"
                  >
                    <div className="w-9 h-9 rounded-full overflow-hidden border border-pink-300/70 shrink-0">
                      <HostPortrait
                        portrait={guest.portrait || currentUser.portrait}
                        avatarUrl={guest.avatarUrl}
                        alt={guest.userName}
                        variant="circle"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {guest.userName}
                      </div>
                      <div className="text-[10px] text-white/65">
                        Guest Box #{guest.slotNumber} · {guest.isMuted ? "Muted" : "Live Mic"}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleGuestSlotMute(guest.slotNumber)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center border cursor-pointer ${
                        guest.isMuted
                          ? "bg-rose-500/35 border-rose-300/60"
                          : "bg-white/12 border-white/20"
                      }`}
                      aria-label="Toggle guest mic"
                    >
                      {guest.isMuted ? (
                        <MicOff className="w-3.5 h-3.5 text-rose-200" />
                      ) : (
                        <Mic className="w-3.5 h-3.5 text-white" />
                      )}
                    </button>
                    {(isOwnerGoLive || guest.isLocal) && (
                      <button
                        type="button"
                        onClick={() => handleRemoveGuest(guest.slotNumber)}
                        className="w-8 h-8 rounded-full bg-rose-500/25 hover:bg-rose-500/45 border border-rose-300/45 flex items-center justify-center cursor-pointer"
                        aria-label={`Remove ${guest.userName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-100" />
                      </button>
                    )}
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
