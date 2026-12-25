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
  UserPlus,
  Check,
  Heart,
  Clock,
  Share2,
  MoreHorizontal,
  Copy,
  ChevronLeft,
  Video,
  VideoOff,
} from "lucide-react";
import { makeVoiceSeats } from "../data/seedData";
import {
  livekitManager,
  type LiveKitRemotePeer,
  type LiveKitRole,
  type RoomSignalEvent,
} from "../services/livekitService";
import { EndLiveModal } from "./EndLiveModal";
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

function formatElapsed(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function SeatRemoteVideo({ peer }: { peer: LiveKitRemotePeer }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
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
      ref={ref}
      autoPlay
      playsInline
      muted
      className="w-full h-full object-cover"
    />
  );
}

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
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [seats, setSeats] = useState<RoomSeat[]>(() => makeVoiceSeats(effectiveSeatCount));
  const [vipSeat, setVipSeat] = useState<RoomSeat>({
    seatNumber: 99,
    userName: "VIP Seat",
    isOccupied: false,
    isMuted: false,
    isSpeaking: false,
    camOff: true,
    isVip: true,
  });
  const [guestRequests, setGuestRequests] = useState<GuestRequest[]>([]);
  const [showRequestsSheet, setShowRequestsSheet] = useState(false);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [showGrandEntry, setShowGrandEntry] = useState(true);

  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(true);
  const [hasLocalVideo, setHasLocalVideo] = useState(false);
  const [remotePeers, setRemotePeers] = useState<LiveKitRemotePeer[]>([]);
  const [peerAvatarMap, setPeerAvatarMap] = useState<Record<string, string>>({});
  const [peerCamOffMap, setPeerCamOffMap] = useState<Record<string, boolean>>({});
  const [requestPending, setRequestPending] = useState(false);
  const [requestRejected, setRequestRejected] = useState(false);
  const [chatText, setChatText] = useState("");
  const [showSeatGrid, setShowSeatGrid] = useState(true);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [dismissedRequestId, setDismissedRequestId] = useState<string | null>(null);
  const [language, setLanguage] = useState<RoomLanguage>(initialLanguage);
  const [liveStatusLabel, setLiveStatusLabel] = useState("Voice Live");
  const [participantCount, setParticipantCount] = useState(Math.max(1, host.viewers || 1));
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [likes, setLikes] = useState(host.likes || 0);
  const [isConnected, setIsConnected] = useState(false);
  const onToastRef = useRef(onToast);
  const userNameRef = useRef(currentUser.name || "Guest");
  const guestIdentityRef = useRef(`guest_${Math.floor(100000 + Math.random() * 899999)}`);

  useEffect(() => {
    onToastRef.current = onToast;
  }, [onToast]);

  useEffect(() => {
    userNameRef.current = currentUser.name || "Guest";
  }, [currentUser.name]);

  // Running party duration timer (MM:SS)
  useEffect(() => {
    const t = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    setSeats(makeVoiceSeats(effectiveSeatCount));
  }, [effectiveSeatCount]);

  const roomName = host.channelName || `voice_${host.id}`;
  const roomIdentity = currentUser.uid || guestIdentityRef.current;
  const myAvatarUrl = currentUser.photo || currentUser.avatarUrl;
  const isHostOwner = host.ownerUid
    ? host.ownerUid === currentUser.uid
    : host.id.startsWith("self_") || host.name === currentUser.name;
  const hostOwnerId = isHostOwner ? roomIdentity : host.ownerUid || host.id;
  const mySeatedGuest = !isHostOwner
    ? (vipSeat.isOccupied && vipSeat.userId === roomIdentity ? vipSeat : null) ||
      seats.find((s) => s.isOccupied && s.userId === roomIdentity) ||
      null
    : null;
  const isOnSeat = Boolean(mySeatedGuest);
  const canUseMicCam = isHostOwner || isOnSeat;
  const voiceRole: LiveKitRole = isHostOwner ? "host" : isOnSeat ? "guest" : "viewer";
  const entryItem = getStoreItem(currentUser.equippedEntryId);
  const lastJoinedRoleRef = useRef<LiveKitRole | null>(null);

  const seatsRef = useRef(seats);
  const vipSeatRef = useRef(vipSeat);
  const requestsRef = useRef(guestRequests);
  const camOffRef = useRef(camOff);
  const myAvatarRef = useRef(myAvatarUrl);

  useEffect(() => {
    seatsRef.current = seats;
  }, [seats]);
  useEffect(() => {
    vipSeatRef.current = vipSeat;
  }, [vipSeat]);
  useEffect(() => {
    requestsRef.current = guestRequests;
  }, [guestRequests]);
  useEffect(() => {
    camOffRef.current = camOff;
  }, [camOff]);
  useEffect(() => {
    myAvatarRef.current = myAvatarUrl;
  }, [myAvatarUrl]);

  // Attach local video track whenever local camera is turned ON inside a circular seat
  useEffect(() => {
    if (!camOff && hasLocalVideo && localVideoRef.current) {
      livekitManager.attachLocalVideo(localVideoRef.current);
    }
  }, [camOff, hasLocalVideo, isHostOwner, isOnSeat]);

  // Real-time LiveKit DataChannel handler for Party Room seats, requests, Accept/Reject, camera/DP
  const handleRoomSignal = useRef<(event: RoomSignalEvent, senderId?: string) => void>(() => {});
  handleRoomSignal.current = (event, senderId) => {
    const uid = event.userId || senderId || "";
    if (event.avatarUrl && uid) {
      setPeerAvatarMap((prev) => ({ ...prev, [uid]: event.avatarUrl! }));
    }

    switch (event.type) {
      case "state_sync_request": {
        if (isHostOwner) {
          void livekitManager.publishSignal({
            type: "state_sync",
            userId: roomIdentity,
            camOff: camOffRef.current,
            avatarUrl: myAvatarRef.current,
            payload: {
              seats: seatsRef.current,
              vipSeat: vipSeatRef.current,
              requests: requestsRef.current,
            },
          });
        }
        break;
      }
      case "state_sync": {
        if (!isHostOwner && event.payload && typeof event.payload === "object") {
          const data = event.payload as {
            seats?: RoomSeat[];
            vipSeat?: RoomSeat;
            requests?: GuestRequest[];
          };
          if (event.userId && typeof event.camOff === "boolean") {
            setPeerCamOffMap((prev) => ({ ...prev, [event.userId!]: event.camOff! }));
          }
          if (Array.isArray(data.seats)) {
            setSeats(data.seats.map((s) => (s.userId === hostOwnerId ? { ...s, isOccupied: false, userId: undefined, userName: "Empty" } : s)));
          }
          if (data.vipSeat) {
            setVipSeat(
              data.vipSeat.userId === hostOwnerId
                ? { ...data.vipSeat, isOccupied: false, userId: undefined, userName: "VIP Seat" }
                : data.vipSeat
            );
          }
          if (Array.isArray(data.requests)) {
            setGuestRequests(data.requests);
          }
        }
        break;
      }
      case "request": {
        if (!uid || uid === hostOwnerId) return;
        const alreadySeated =
          (vipSeatRef.current.isOccupied && vipSeatRef.current.userId === uid) ||
          seatsRef.current.some((s) => s.isOccupied && s.userId === uid);
        if (alreadySeated) return;
        const req: GuestRequest = {
          id: event.requestId || `rreq_${uid}_${event.ts || Date.now()}`,
          userId: uid,
          userName: event.userName || "Guest",
          wantsVideo: Boolean(event.wantsVideo),
          preferredSeat: event.preferredSeat,
          avatarUrl: event.avatarUrl,
          portrait: currentUser.portrait,
          timestamp: event.ts || Date.now(),
        };
        setGuestRequests((prev) => [...prev.filter((r) => r.userId !== uid), req]);
        setDismissedRequestId(null);
        if (isHostOwner) {
          onToastRef.current(`${req.userName} requested a seat`);
        }
        break;
      }
      case "cancel_request": {
        if (!uid) return;
        setGuestRequests((prev) => prev.filter((r) => r.userId !== uid));
        break;
      }
      case "accept": {
        const seatNum = event.seatNumber;
        if (!uid || uid === hostOwnerId || !seatNum) return;
        setGuestRequests((prev) => prev.filter((r) => r.userId !== uid));
        // Enforce one person = one seat by clearing any previous seat held by uid
        if (seatNum === 99) {
          setSeats((prev) =>
            prev.map((s) =>
              s.userId === uid
                ? { ...s, userId: undefined, userName: "Empty", isOccupied: false, isSpeaking: false, camOff: true, frameId: undefined, portrait: undefined, avatarUrl: undefined }
                : s
            )
          );
          setVipSeat((prev) => ({
            ...prev,
            userId: uid,
            userName: (event.userName || "Guest").split(" ")[0],
            isOccupied: true,
            isMuted: false,
            isSpeaking: true,
            camOff: true,
            avatarUrl: event.avatarUrl,
            portrait: prev.portrait || currentUser.portrait,
          }));
        } else {
          setVipSeat((prev) =>
            prev.userId === uid
              ? { ...prev, userId: undefined, userName: "VIP Seat", isOccupied: false, isSpeaking: false, camOff: true, frameId: undefined, portrait: undefined, avatarUrl: undefined }
              : prev
          );
          setSeats((prev) =>
            prev.map((s) => {
              if (s.userId === uid && s.seatNumber !== seatNum) {
                return { ...s, userId: undefined, userName: "Empty", isOccupied: false, isSpeaking: false, camOff: true, frameId: undefined, portrait: undefined, avatarUrl: undefined };
              }
              if (s.seatNumber === seatNum) {
                return {
                  ...s,
                  userId: uid,
                  userName: (event.userName || "Guest").split(" ")[0],
                  isOccupied: true,
                  isMuted: false,
                  isSpeaking: true,
                  camOff: true,
                  avatarUrl: event.avatarUrl,
                  portrait: s.portrait || currentUser.portrait,
                };
              }
              return s;
            })
          );
        }
        if (uid === roomIdentity) {
          setRequestPending(false);
          setRequestRejected(false);
          setShowRequestsSheet(false);
          onToastRef.current(
            seatNum === 99
              ? "Host accepted you onto the VIP seat!"
              : `Host accepted you onto Seat #${seatNum}!`
          );
        }
        break;
      }
      case "reject": {
        if (uid) {
          setGuestRequests((prev) => prev.filter((r) => r.userId !== uid));
        }
        if (uid === roomIdentity) {
          setRequestPending(false);
          setRequestRejected(true);
          onToastRef.current("Host rejected your request. You cannot sit.");
        }
        break;
      }
      case "leave_seat":
      case "remove_guest": {
        const targetUid = event.userId || senderId;
        if (!targetUid) return;
        setVipSeat((prev) =>
          prev.userId === targetUid
            ? { ...prev, userId: undefined, userName: "VIP Seat", isOccupied: false, isSpeaking: false, camOff: true, frameId: undefined, portrait: undefined, avatarUrl: undefined }
            : prev
        );
        setSeats((prev) =>
          prev.map((s) =>
            s.userId === targetUid
              ? { ...s, userId: undefined, userName: "Empty", isOccupied: false, isSpeaking: false, camOff: true, frameId: undefined, portrait: undefined, avatarUrl: undefined }
              : s
          )
        );
        if (targetUid === roomIdentity) {
          setHasLocalVideo(false);
          setCamOff(true);
          if (event.type === "remove_guest") {
            onToastRef.current("Host removed you from your seat");
          }
        }
        break;
      }
      case "mute_state": {
        if (!uid || typeof event.isMuted !== "boolean") return;
        setVipSeat((prev) =>
          prev.userId === uid ? { ...prev, isMuted: event.isMuted!, isSpeaking: !event.isMuted! } : prev
        );
        setSeats((prev) =>
          prev.map((s) =>
            s.userId === uid ? { ...s, isMuted: event.isMuted!, isSpeaking: !event.isMuted! } : s
          )
        );
        break;
      }
      case "cam_state": {
        if (!uid || typeof event.camOff !== "boolean") return;
        setPeerCamOffMap((prev) => ({ ...prev, [uid]: event.camOff! }));
        setVipSeat((prev) =>
          prev.userId === uid ? { ...prev, camOff: event.camOff, avatarUrl: event.avatarUrl || prev.avatarUrl } : prev
        );
        setSeats((prev) =>
          prev.map((s) =>
            s.userId === uid ? { ...s, camOff: event.camOff, avatarUrl: event.avatarUrl || s.avatarUrl } : s
          )
        );
        break;
      }
      default:
        break;
    }
  };

  useEffect(() => {
    livekitManager.setSignalHandler((evt, senderId) => handleRoomSignal.current(evt, senderId));
    return () => {
      livekitManager.setSignalHandler(null);
    };
  }, []);

  // Broadcast updated DP to room if user changes DP while in party room
  useEffect(() => {
    if (!isConnected || !myAvatarUrl) return;
    void livekitManager.publishSignal({
      type: "cam_state",
      userId: roomIdentity,
      camOff: camOffRef.current,
      avatarUrl: myAvatarUrl,
    });
  }, [myAvatarUrl, isConnected, roomIdentity]);

  useEffect(() => {
    let active = true;
    const roleChangedToSpeaker =
      lastJoinedRoleRef.current === "viewer" && voiceRole === "guest";
    if (lastJoinedRoleRef.current !== null && !roleChangedToSpeaker) {
      return;
    }
    lastJoinedRoleRef.current = voiceRole;
    setLiveStatusLabel("Connecting...");

    livekitManager
      .joinRoom({
        roomName,
        identity: roomIdentity,
        name: userNameRef.current,
        role: voiceRole,
        enableVideo: false,
        audioContainer: audioContainerRef.current,
        onRemotePeersChange: (peers) => {
          if (!active) return;
          setRemotePeers(peers);
        },
        onParticipantCountChange: (count) => {
          if (!active) return;
          setParticipantCount(Math.max(1, count));
        },
        onSignalEvent: (evt, senderId) => {
          if (!active) return;
          handleRoomSignal.current(evt, senderId);
        },
        onReconnecting: () => {
          if (!active) return;
          setLiveStatusLabel("Reconnecting...");
        },
        onReconnected: () => {
          if (!active) return;
          setIsConnected(true);
          setLiveStatusLabel("Voice Live");
        },
        onMediaWarning: (msg) => {
          if (!active) return;
          onToastRef.current(msg);
        },
        onDisconnected: () => {
          if (!active) return;
          setIsConnected(false);
          setLiveStatusLabel("Disconnected");
        },
      })
      .then(() => {
        if (!active) return;
        setIsConnected(true);
        setLiveStatusLabel("Voice Live");
        if (isHostOwner) {
          void livekitManager.publishSignal({
            type: "cam_state",
            userId: roomIdentity,
            camOff: camOffRef.current,
            avatarUrl: myAvatarRef.current,
          });
        } else {
          void livekitManager.publishSignal({
            type: "state_sync_request",
            userId: roomIdentity,
          });
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("cancelled") || msg.includes("superseded")) return;
        setIsConnected(false);
        setLiveStatusLabel("Offline");
        onToastRef.current(msg);
      });

    return () => {
      active = false;
    };
  }, [roomName, roomIdentity, voiceRole]);

  // Cleanly disconnect only when actually leaving the room screen
  useEffect(() => {
    return () => {
      lastJoinedRoleRef.current = null;
      void livekitManager.leaveRoom();
    };
  }, [roomName, roomIdentity]);

  const spawnHearts = (xPercent = 50, count = 5) => {
    const burst = createHeartBurst(count, xPercent);
    setHearts((prev) => [...prev.slice(-24), ...burst]);
    setLikes((l) => l + 1);
    const ids = new Set(burst.map((h) => h.id));
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !ids.has(h.id)));
    }, 1500);
  };

  const handleShareRoom = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?party=${encodeURIComponent(
      roomName
    )}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    onToast("Party room invite link copied!");
  };

  const handleConfirmEndParty = async () => {
    setShowEndConfirm(false);
    lastJoinedRoleRef.current = null;
    await livekitManager.leaveRoom();
    onClose();
  };

  const handleRoomDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    void livekitManager.unlockAudio();
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      const rect = e.currentTarget.getBoundingClientRect();
      const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
      spawnHearts(xPercent, 6);
    }
    lastTapRef.current = now;
  };

  const toggleMic = async () => {
    if (!canUseMicCam) {
      onToast("Request a seat and wait for host to accept first");
      return;
    }
    const next = !micMuted;
    setMicMuted(next);
    await livekitManager.setMicMuted(next);
    setVipSeat((prev) =>
      prev.userId === roomIdentity ? { ...prev, isMuted: next, isSpeaking: !next } : prev
    );
    setSeats((prev) =>
      prev.map((s) =>
        s.userId === roomIdentity ? { ...s, isMuted: next, isSpeaking: !next } : s
      )
    );
    void livekitManager.publishSignal({
      type: "mute_state",
      userId: roomIdentity,
      isMuted: next,
    });
    onToast(next ? "Microphone muted" : "Microphone live");
  };

  const toggleCam = async () => {
    if (!canUseMicCam) {
      onToast("Request a seat and wait for host to accept first");
      return;
    }
    const next = !camOff;
    setCamOff(next);
    const live = await livekitManager.setCameraOff(next, next ? null : localVideoRef.current);
    setHasLocalVideo(live && !next);
    setVipSeat((prev) =>
      prev.userId === roomIdentity ? { ...prev, camOff: next, avatarUrl: myAvatarUrl } : prev
    );
    setSeats((prev) =>
      prev.map((s) =>
        s.userId === roomIdentity ? { ...s, camOff: next, avatarUrl: myAvatarUrl } : s
      )
    );
    void livekitManager.publishSignal({
      type: "cam_state",
      userId: roomIdentity,
      camOff: next,
      avatarUrl: myAvatarUrl,
    });
    onToast(next ? "Camera off — showing DP photo" : "Camera on in your seat");
  };

  const handleLanguageChange = (lang: RoomLanguage) => {
    setLanguage(lang);
    onSendRoomMessage(LANGUAGE_GREETINGS[lang]);
    onToast(`Room language: ${lang}`);
  };

  const leaveOwnSeat = () => {
    setVipSeat((prev) =>
      prev.userId === roomIdentity
        ? {
            ...prev,
            userId: undefined,
            userName: "VIP Seat",
            isOccupied: false,
            isSpeaking: false,
            camOff: true,
            frameId: undefined,
            portrait: undefined,
            avatarUrl: undefined,
          }
        : prev
    );
    setSeats((prev) =>
      prev.map((s) =>
        s.userId === roomIdentity
          ? {
              ...s,
              userId: undefined,
              userName: "Empty",
              isOccupied: false,
              isSpeaking: false,
              camOff: true,
              frameId: undefined,
              portrait: undefined,
              avatarUrl: undefined,
            }
          : s
      )
    );
    setCamOff(true);
    setHasLocalVideo(false);
    void livekitManager.setCameraOff(true);
    void livekitManager.publishSignal({
      type: "leave_seat",
      userId: roomIdentity,
    });
    onToast("Left your seat");
  };

  const handleRemoveFromSeat = (targetSeat: RoomSeat) => {
    if (!isHostOwner || !targetSeat.userId) return;
    const targetUid = targetSeat.userId;
    if (targetSeat.seatNumber === 99) {
      setVipSeat((prev) => ({
        ...prev,
        userId: undefined,
        userName: "VIP Seat",
        isOccupied: false,
        isSpeaking: false,
        camOff: true,
        frameId: undefined,
        portrait: undefined,
        avatarUrl: undefined,
      }));
    } else {
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === targetSeat.seatNumber
            ? {
                ...s,
                userId: undefined,
                userName: "Empty",
                isOccupied: false,
                isSpeaking: false,
                camOff: true,
                frameId: undefined,
                portrait: undefined,
                avatarUrl: undefined,
              }
            : s
        )
      );
    }
    void livekitManager.publishSignal({
      type: "remove_guest",
      userId: targetUid,
      seatNumber: targetSeat.seatNumber,
    });
    onToast(`Removed ${targetSeat.userName} from seat`);
  };

  const handleRequestSeat = (preferredSeat?: number) => {
    if (isHostOwner) {
      onToast("Host stays on the host seat only");
      return;
    }
    if (isOnSeat) {
      onToast("You are already on a seat (one person, one seat)");
      return;
    }
    if (requestPending) {
      setRequestPending(false);
      setGuestRequests((prev) => prev.filter((r) => r.userId !== roomIdentity));
      void livekitManager.publishSignal({
        type: "cancel_request",
        userId: roomIdentity,
      });
      onToast("Seat request cancelled");
      return;
    }
    const req: GuestRequest = {
      id: `rreq_${roomIdentity}_${Date.now()}`,
      userId: roomIdentity,
      userName: currentUser.name || "Guest",
      wantsVideo: !camOff,
      preferredSeat,
      portrait: currentUser.portrait,
      avatarUrl: myAvatarUrl,
      timestamp: Date.now(),
    };
    setRequestRejected(false);
    setRequestPending(true);
    setGuestRequests((prev) => [...prev.filter((r) => r.userId !== req.userId), req]);
    setDismissedRequestId(null);
    void livekitManager.publishSignal({
      type: "request",
      requestId: req.id,
      userId: req.userId,
      userName: req.userName,
      preferredSeat,
      wantsVideo: req.wantsVideo,
      avatarUrl: req.avatarUrl,
    });
    onToast(
      preferredSeat === 99
        ? "Requested VIP seat — waiting for host to accept"
        : preferredSeat
        ? `Requested Seat #${preferredSeat} — waiting for host to accept`
        : "Requested seat — waiting for host to accept"
    );
  };

  const toggleVipSeat = () => {
    // Host stays on host seat ONLY
    if (isHostOwner) {
      if (vipSeat.isOccupied && vipSeat.userId) {
        handleRemoveFromSeat(vipSeat);
      } else {
        onToast("Host stays on the host seat only");
        setShowRequestsSheet(true);
      }
      return;
    }
    // Viewer already on VIP seat -> leave
    if (vipSeat.isOccupied && vipSeat.userId === roomIdentity) {
      leaveOwnSeat();
      return;
    }
    // Viewer already on another seat -> one person one seat!
    if (isOnSeat) {
      onToast("One person can only sit on one seat");
      return;
    }
    if (vipSeat.isOccupied) {
      onToast("VIP seat is occupied");
      return;
    }
    // Viewer MUST request and be accepted by host
    handleRequestSeat(99);
  };

  const toggleSeatJoin = (seatNum: number) => {
    const seat = seats.find((s) => s.seatNumber === seatNum);
    if (!seat) return;
    // Host stays on host seat ONLY
    if (isHostOwner) {
      if (seat.isOccupied && seat.userId) {
        handleRemoveFromSeat(seat);
      } else {
        onToast("Host stays on the host seat only");
        setShowRequestsSheet(true);
      }
      return;
    }
    // Viewer already on THIS seat -> leave
    if (seat.isOccupied && seat.userId === roomIdentity) {
      leaveOwnSeat();
      return;
    }
    // Viewer already on another seat -> one person one seat!
    if (isOnSeat) {
      onToast("One person can only sit on one seat");
      return;
    }
    if (seat.isOccupied) {
      onToast(`Seat #${seatNum} is already occupied`);
      return;
    }
    // Viewer MUST request and be accepted by host
    handleRequestSeat(seatNum);
  };

  const handleAcceptGuest = (req: GuestRequest) => {
    if (!isHostOwner) {
      onToast("Only the host can accept requests");
      return;
    }
    if (req.userId === hostOwnerId) {
      setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
      onToast("Host stays on the host seat only");
      return;
    }
    const alreadyOnVip = vipSeat.isOccupied && vipSeat.userId === req.userId;
    const alreadyOnSeat = seats.find((s) => s.isOccupied && s.userId === req.userId);
    if (alreadyOnVip || alreadyOnSeat) {
      setGuestRequests((prev) => prev.filter((r) => r.id !== req.id));
      onToast(`${req.userName} is already seated`);
      return;
    }

    // Choose ONE empty seat (VIP if requested & empty, else requested seat if empty, else first empty seat)
    let targetSeat: number | null = null;
    if (req.preferredSeat === 99 && !vipSeat.isOccupied) {
      targetSeat = 99;
    } else if (
      req.preferredSeat &&
      seats.some((s) => s.seatNumber === req.preferredSeat && !s.isOccupied)
    ) {
      targetSeat = req.preferredSeat;
    } else {
      targetSeat = seats.find((s) => !s.isOccupied)?.seatNumber ?? null;
    }

    if (targetSeat === null) {
      onToast("All seats are full. Remove a guest first.");
      return;
    }

    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id && r.userId !== req.userId));
    if (targetSeat === 99) {
      setVipSeat((prev) => ({
        ...prev,
        userId: req.userId,
        userName: req.userName.split(" ")[0],
        isOccupied: true,
        isMuted: false,
        isSpeaking: true,
        camOff: true,
        portrait: req.portrait || currentUser.portrait,
        avatarUrl: req.avatarUrl,
      }));
    } else {
      const seatNum = targetSeat;
      setSeats((prev) =>
        prev.map((s) =>
          s.seatNumber === seatNum
            ? {
                ...s,
                userId: req.userId,
                userName: req.userName.split(" ")[0],
                isOccupied: true,
                isMuted: false,
                isSpeaking: true,
                camOff: true,
                portrait: req.portrait || currentUser.portrait,
                avatarUrl: req.avatarUrl,
              }
            : s
        )
      );
    }

    void livekitManager.publishSignal({
      type: "accept",
      requestId: req.id,
      userId: req.userId,
      userName: req.userName,
      seatNumber: targetSeat,
      avatarUrl: req.avatarUrl,
    });
    setShowRequestsSheet(false);
    onSendRoomMessage(
      targetSeat === 99
        ? `accepted ${req.userName} on VIP Seat!`
        : `accepted ${req.userName} on Seat #${targetSeat}!`
    );
    onToast(
      targetSeat === 99
        ? `${req.userName} is now on VIP Seat`
        : `${req.userName} is now on Seat #${targetSeat}`
    );
  };

  const handleDeclineGuest = (req: GuestRequest) => {
    if (!isHostOwner) return;
    setGuestRequests((prev) => prev.filter((r) => r.id !== req.id && r.userId !== req.userId));
    void livekitManager.publishSignal({
      type: "reject",
      requestId: req.id,
      userId: req.userId,
    });
    onToast(`Rejected ${req.userName}'s seat request`);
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

  const latestPendingRequest = guestRequests.find((r) => r.id !== dismissedRequestId) || null;
  const seatedCount =
    1 + (vipSeat.isOccupied ? 1 : 0) + seats.filter((s) => s.isOccupied).length;
  const peopleCount = Math.max(participantCount, seatedCount);

  return (
    <div
      onClick={handleRoomDoubleTap}
      className="h-full flex flex-col text-white overflow-hidden relative bg-[radial-gradient(circle_at_50%_18%,#6B19A8_0%,#2B0B59_45%,#120329_100%)]"
    >
      {/* Hidden container for remote audio playback */}
      <div ref={audioContainerRef} className="hidden" />
      <FlyingHeartsLayer hearts={hearts} />

      {/* Decorative glowing stage arcs matching Image 2 */}
      <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[520px] h-[250px] rounded-full border border-pink-400/25 shadow-[0_0_90px_rgba(255,46,147,0.18)]" />
      <div className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 w-[380px] h-[190px] rounded-full border border-purple-300/25" />
      <Music className="absolute right-6 bottom-36 w-12 h-12 text-sky-400/18 rotate-12 pointer-events-none" />

      {/* Grand VIP / Guardian / Store Entry Animation */}
      {showGrandEntry && (
        <GrandEntryOverlay
          userName={currentUser.name || "Guest"}
          entryItem={entryItem}
          vipTier={currentUser.vipTier}
          onDone={() => setShowGrandEntry(false)}
        />
      )}

      {/* Top Room Header matching Image 2: < Logo Title • People Timer Share More */}
      <header className="px-2.5 pt-3 pb-1.5 flex items-center justify-between gap-1.5 shrink-0 relative z-20">
        <div className="flex items-center gap-1.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowEndConfirm(true);
            }}
            aria-label="End voice party"
            className="w-8 h-8 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-[9px] overflow-hidden border border-pink-300/45 shrink-0">
            <img
              src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
              alt="NEXO Live"
              className="w-full h-full object-cover scale-[1.18]"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-extrabold text-white truncate leading-tight">
              {host.roomTitle}
            </div>
            <div className="text-[9px] text-pink-200/85 truncate flex items-center gap-1 leading-tight">
              <Volume2 className="w-2.5 h-2.5 shrink-0" />
              {liveStatusLabel} • {language}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {/* People Count Pill */}
          <span className="inline-flex items-center gap-1 px-2 h-7 rounded-full bg-black/42 border border-white/20 text-[10px] font-bold text-white tabular-nums">
            <Users className="w-3 h-3 text-pink-300" />
            {peopleCount}
          </span>

          {/* Running Minutes Timer Pill */}
          <span className="inline-flex items-center gap-1 px-2 h-7 rounded-full bg-black/42 border border-white/20 text-[10px] font-bold text-white tabular-nums">
            <Clock className="w-3 h-3 text-amber-300" />
            {formatElapsed(elapsedSeconds)}
          </span>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleShareRoom();
            }}
            aria-label="Share party room"
            className="w-7 h-7 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowEndConfirm(true);
            }}
            aria-label="Close party room"
            className="w-7 h-7 rounded-full bg-rose-500/25 border border-rose-300/40 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Second row: likes pill + Requests pill with badge matching Image 2 */}
      <div className="px-3 pb-1 flex items-center justify-between gap-2 shrink-0 relative z-20">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            spawnHearts(22, 4);
          }}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/38 border border-white/15 text-[10px] font-bold text-pink-100 cursor-pointer tabular-nums"
        >
          <Heart className="w-3 h-3 text-[#FF5CA8] fill-[#FF5CA8]" />
          {likes} likes · {seatedCount} seated
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowRequestsSheet(true);
          }}
          className="relative inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#A21CAF]/90 to-[#FF2E93]/90 border border-pink-200/50 text-[10px] font-extrabold text-white shadow-[0_0_16px_rgba(255,46,147,0.45)] cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Requests
          {guestRequests.length > 0 && (
            <span className="min-w-[16px] h-4 px-1 rounded-full bg-white text-[#C026D3] text-[9px] font-black flex items-center justify-center">
              {guestRequests.length}
            </span>
          )}
        </button>
      </div>

      {/* Host seat (top center with golden crown) + VIP seat flanking left matching Image 2 */}
      <div className="flex items-end justify-center gap-6 pt-1 pb-1.5 shrink-0 relative z-10">
        {/* VIP Seat — camera ON shows live video only; camera OFF shows DP */}
        {(() => {
          const vipIsSelf = vipSeat.isOccupied && vipSeat.userId === roomIdentity;
          const vipRemotePeer =
            vipSeat.isOccupied && !vipIsSelf && vipSeat.userId
              ? remotePeers.find((p) => p.identity === vipSeat.userId) || null
              : null;
          const vipAvatar = vipSeat.userId
            ? peerAvatarMap[vipSeat.userId] || vipSeat.avatarUrl
            : vipSeat.avatarUrl;
          const vipShowVideo = vipIsSelf
            ? hasLocalVideo && !camOff
            : Boolean(vipRemotePeer?.hasVideo && !(vipSeat.userId && peerCamOffMap[vipSeat.userId]));

          return (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleVipSeat();
              }}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div className="relative">
                <Crown className="w-3.5 h-3.5 text-amber-300 absolute -top-3 left-1/2 -translate-x-1/2 drop-shadow-md z-10" />
                {vipSeat.isSpeaking && (
                  <span className="animate-speak-ring absolute -inset-1 rounded-full border-2 border-amber-300/90" />
                )}
                <div
                  className={`w-[52px] h-[52px] rounded-full overflow-hidden border-2 border-amber-300 bg-gradient-to-br from-amber-500/30 to-pink-600/30 shadow-[0_0_20px_rgba(251,191,36,0.45)] flex items-center justify-center group-active:scale-95 transition-transform ${getFrameClass(
                    vipSeat.frameId
                  )}`}
                >
                  {vipSeat.isOccupied ? (
                    vipShowVideo ? (
                      vipIsSelf ? (
                        <video
                          ref={localVideoRef}
                          autoPlay
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        vipRemotePeer && <SeatRemoteVideo peer={vipRemotePeer} />
                      )
                    ) : (
                      <HostPortrait
                        portrait={vipSeat.portrait || currentUser.portrait}
                        avatarUrl={vipAvatar}
                        alt={vipSeat.userName}
                        variant="circle"
                      />
                    )
                  ) : (
                    <Crown className="w-5 h-5 text-amber-300/80" />
                  )}
                </div>
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[8px] font-black text-[#2B0C4A] whitespace-nowrap">
                  VIP
                </span>
              </div>
              <div className="text-[10px] font-bold text-amber-200 mt-2 truncate max-w-[68px]">
                {vipSeat.userName}
              </div>
            </button>
          );
        })()}

        {/* Center HOST Seat — camera ON shows live video only; camera OFF shows DP */}
        {(() => {
          const hostRemotePeer = !isHostOwner
            ? remotePeers.find((p) => p.identity === hostOwnerId) || remotePeers[0] || null
            : null;
          const hostDp = isHostOwner
            ? myAvatarUrl
            : peerAvatarMap[hostOwnerId] ||
              (hostRemotePeer ? peerAvatarMap[hostRemotePeer.identity] : undefined) ||
              host.avatarUrl;
          const hostShowVideo = isHostOwner
            ? hasLocalVideo && !camOff
            : Boolean(hostRemotePeer?.hasVideo && !peerCamOffMap[hostRemotePeer.identity]);

          return (
            <div className="flex flex-col items-center -mb-0.5">
              <div className="relative">
                <Crown className="w-5 h-5 text-amber-300 fill-amber-300 absolute -top-4 left-1/2 -translate-x-1/2 drop-shadow-[0_0_10px_rgba(251,191,36,0.85)] z-10" />
                <span className="animate-speak-ring absolute -inset-1.5 rounded-full border-2 border-[#FF2E93]/85" />
                <div
                  className={`w-[68px] h-[68px] rounded-full overflow-hidden border-2 border-amber-200 shadow-[0_0_30px_rgba(255,46,147,0.65)] ${getFrameClass(
                    isHostOwner ? currentUser.equippedFrameId : undefined
                  )}`}
                >
                  {hostShowVideo ? (
                    isHostOwner ? (
                      <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      hostRemotePeer && <SeatRemoteVideo peer={hostRemotePeer} />
                    )
                  ) : (
                    <HostPortrait
                      portrait={isHostOwner ? currentUser.portrait : host.portrait}
                      avatarUrl={hostDp}
                      alt={isHostOwner ? currentUser.name : host.name}
                      variant="circle"
                    />
                  )}
                </div>
                <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 via-[#FF5CA8] to-[#FF2E93] text-[9px] font-black text-[#24094E] whitespace-nowrap shadow-md">
                  HOST
                </span>
              </div>
              <div className="flex items-center gap-1 mt-2">
                <span className="text-[11px] font-extrabold text-white">
                  {(isHostOwner ? currentUser.name : host.name).split(" ")[0]}
                </span>
                <span className="px-1.5 py-0.5 rounded-full bg-purple-500/50 border border-pink-300/35 text-[8px] font-bold text-pink-100 tabular-nums">
                  LV.{(isHostOwner ? currentUser.level : host.level) || 1}
                </span>
              </div>
            </div>
          );
        })()}

        {/* Language Quick Pill */}
        <div className="flex flex-col gap-1 items-center pb-2">
          {(["Urdu", "Saraiki"] as RoomLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleLanguageChange(lang);
              }}
              className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border transition-all cursor-pointer ${
                language === lang
                  ? "nexo-pink-btn border-pink-200/60 text-white"
                  : "bg-black/35 border-white/20 text-white/80 hover:text-white"
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic Guest Seats Grid (4 / 6 / 8 / 16 seats) matching Image 2 */}
      {showSeatGrid && (
        <div className={`px-3 py-1 grid shrink-0 relative z-10 w-full ${seatGridClass}`}>
          {seats.map((seat) => {
            const isSeatSelf = seat.isOccupied && seat.userId === roomIdentity;
            const seatPeer =
              seat.isOccupied && !isSeatSelf && seat.userId
                ? remotePeers.find((p) => p.identity === seat.userId) || null
                : null;
            const seatAvatar = seat.userId
              ? peerAvatarMap[seat.userId] || seat.avatarUrl
              : seat.avatarUrl;
            const seatShowVideo = isSeatSelf
              ? hasLocalVideo && !camOff
              : Boolean(seatPeer?.hasVideo && !(seat.userId && peerCamOffMap[seat.userId]));

            return (
              <button
                key={seat.seatNumber}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSeatJoin(seat.seatNumber);
                }}
                className="flex flex-col items-center group cursor-pointer"
              >
                <div className="relative">
                  {seat.isSpeaking && (
                    <span className="animate-speak-ring absolute -inset-[3px] rounded-full border border-pink-400/90" />
                  )}
                  <div
                    className={`${seatSizeClass} rounded-full overflow-hidden border-2 transition-transform group-active:scale-95 flex items-center justify-center ${
                      seat.isOccupied
                        ? `border-[#FF5CA8]/80 bg-purple-900/60 shadow-[0_0_16px_rgba(255,46,147,0.35)] ${getFrameClass(
                            seat.frameId
                          )}`
                        : "border-dashed border-purple-300/45 bg-white/8"
                    }`}
                  >
                    {seat.isOccupied ? (
                      seatShowVideo ? (
                        isSeatSelf ? (
                          <video
                            ref={localVideoRef}
                            autoPlay
                            muted
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          seatPeer && <SeatRemoteVideo peer={seatPeer} />
                        )
                      ) : (
                        <HostPortrait
                          portrait={seat.portrait || currentUser.portrait}
                          avatarUrl={seatAvatar}
                          alt={seat.userName}
                          variant="circle"
                        />
                      )
                    ) : (
                      <span className="text-lg font-bold text-white/60 leading-none">+</span>
                    )}
                  </div>
                  {seat.isOccupied && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-black/80 border border-white/30 flex items-center justify-center">
                      {seat.isMuted ? (
                        <MicOff className="w-2.5 h-2.5 text-pink-400" />
                      ) : (
                        <Mic className="w-2.5 h-2.5 text-emerald-300" />
                      )}
                    </span>
                  )}
                </div>
                <span
                  className={`${
                    effectiveSeatCount === 16 ? "text-[8px]" : "text-[9px]"
                  } font-semibold text-white/90 mt-0.5 truncate max-w-[66px]`}
                >
                  {seat.isOccupied ? seat.userName : "Empty"}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Floating New Request Accept / Reject Card (HOST ONLY) matching Image 2 */}
      {isHostOwner && latestPendingRequest && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-3 mt-1 rounded-2xl bg-gradient-to-br from-[#4D148A]/95 via-[#2C0B5E]/95 to-[#1E0742]/95 backdrop-blur-md border border-pink-300/45 p-3 shadow-[0_12px_36px_rgba(255,46,147,0.28)] relative z-20 shrink-0 animate-fade-in"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-500/45 border border-pink-300/40 text-[9px] font-extrabold text-pink-100">
              New Request
            </span>
            <button
              type="button"
              onClick={() => setDismissedRequestId(latestPendingRequest.id)}
              aria-label="Dismiss request card"
              className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/75 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-pink-300 shrink-0">
              <HostPortrait
                portrait={latestPendingRequest.portrait || currentUser.portrait}
                avatarUrl={latestPendingRequest.avatarUrl}
                alt={latestPendingRequest.userName}
                variant="circle"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-extrabold text-white truncate">
                {latestPendingRequest.userName}
              </div>
              <div className="text-[10px] text-pink-200/85">
                Wants to join the mic
                {latestPendingRequest.preferredSeat
                  ? ` · Seat #${latestPendingRequest.preferredSeat}`
                  : ""}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDeclineGuest(latestPendingRequest)}
              className="h-9 rounded-full bg-white/12 hover:bg-white/18 border border-white/20 text-xs font-bold text-white cursor-pointer"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => handleAcceptGuest(latestPendingRequest)}
              className="h-9 rounded-full bg-gradient-to-r from-[#FF2E93] to-[#7C3AED] text-xs font-extrabold text-white inline-flex items-center justify-center gap-1 cursor-pointer shadow-md"
            >
              <Check className="w-3.5 h-3.5" />
              Accept
            </button>
          </div>
        </div>
      )}

      {/* Live scrolling chat messages overlay */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-1.5 flex flex-col justify-end gap-1.5 relative z-10 min-h-0">
        {roomMessages.map((msg) => (
          <div
            key={msg.id}
            className={`self-start max-w-[90%] rounded-2xl px-3 py-1 text-[11px] leading-snug backdrop-blur-sm ${
              msg.isGift
                ? "bg-gradient-to-r from-pink-600/80 to-purple-600/80 border border-pink-300/45 text-white font-semibold"
                : msg.isSystem
                ? "bg-black/28 text-white/90"
                : getBubbleClass(msg.bubbleId)
            }`}
          >
            {msg.isSystem ? (
              <span>
                <span className="font-bold text-pink-300">{msg.sender}</span> {msg.text}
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
        <div
          onClick={(e) => e.stopPropagation()}
          className="px-3.5 pb-1 relative z-20 flex items-center gap-2 justify-end animate-fade-in"
        >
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

      {/* Bottom Voice Room Control Bar matching Image 2 (NO PK!) */}
      <form
        onSubmit={handleSend}
        onClick={(e) => e.stopPropagation()}
        className="px-3 pt-1.5 pb-3.5 flex items-center gap-1.5 shrink-0 relative z-20"
      >
        <div className="flex-1 h-10 rounded-full bg-white/12 backdrop-blur-md border border-white/20 px-3 flex items-center gap-2 min-w-0">
          <input
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder="Say something..."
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
          onClick={() => setShowEmojis((v) => !v)}
          aria-label="Open emoji reactions"
          className="w-9 h-9 rounded-full bg-white/12 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <Smile className="w-4 h-4" />
        </button>

        {/* Prominent Glowing Gift Pill matching Image 2 */}
        <button
          type="button"
          onClick={() => onOpenGift(host)}
          aria-label="Send gift"
          className="h-10 px-3 rounded-2xl bg-gradient-to-b from-[#FF5CA8] via-[#EC2C8C] to-[#9333EA] border border-pink-200/60 flex items-center gap-1 text-[11px] font-black text-white shadow-[0_0_20px_rgba(255,46,147,0.55)] cursor-pointer shrink-0"
        >
          <Gift className="w-4 h-4" />
          Gift
        </button>

        <button
          type="button"
          onClick={() => void toggleCam()}
          aria-label={camOff ? "Turn camera on" : "Turn camera off"}
          className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${
            camOff
              ? "bg-white/12 border-white/18 text-white/80"
              : "bg-pink-500/45 border-pink-300/65 text-white"
          }`}
        >
          {camOff ? <VideoOff className="w-4 h-4" /> : <Video className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={toggleMic}
          aria-label="Toggle microphone"
          className={`w-9 h-9 rounded-full border flex items-center justify-center cursor-pointer shrink-0 ${
            micMuted
              ? "bg-rose-500/45 border-rose-300/60 text-white"
              : "bg-white/12 border-white/18 text-white"
          }`}
        >
          {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMoreMenu((v) => !v)}
            aria-label="More room options"
            className="w-9 h-9 rounded-full bg-white/12 border border-white/18 flex items-center justify-center text-white cursor-pointer shrink-0"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMoreMenu && (
            <div className="absolute right-0 bottom-11 w-44 rounded-2xl bg-[#2A0B52]/96 backdrop-blur-md border border-white/20 p-1.5 shadow-2xl space-y-1 z-30">
              <button
                type="button"
                onClick={() => {
                  setShowSeatGrid((v) => !v);
                  setShowMoreMenu(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-left text-[11px] font-bold hover:bg-white/12 flex items-center gap-2 cursor-pointer"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-pink-300" />
                {showSeatGrid ? "Hide Seats" : "Show Seats"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowRequestsSheet(true);
                  setShowMoreMenu(false);
                }}
                className="w-full px-3 py-2 rounded-xl text-left text-[11px] font-bold hover:bg-white/12 flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-300" />
                Requests ({guestRequests.length})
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
      </form>

      {/* End Voice Party Confirmation Modal */}
      <EndLiveModal
        open={showEndConfirm}
        roomKind="party"
        onCancel={() => setShowEndConfirm(false)}
        onConfirm={() => void handleConfirmEndParty()}
      />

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
                onClick={() => (isOnSeat ? leaveOwnSeat() : handleRequestSeat())}
                className={`w-full h-10 rounded-full text-xs font-extrabold cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                  isOnSeat
                    ? "bg-rose-500/35 border border-rose-300/60 text-rose-100"
                    : requestPending
                    ? "bg-amber-500/35 border border-amber-300/60 text-amber-100"
                    : requestRejected
                    ? "bg-rose-500/35 border border-rose-300/60 text-rose-100"
                    : "nexo-pink-btn text-white"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                {isOnSeat
                  ? "Leave My Seat"
                  : requestPending
                  ? "Cancel Request"
                  : requestRejected
                  ? "Request Again"
                  : "Request Mic Seat"}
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
                        {req.preferredSeat === 99
                          ? "VIP Seat"
                          : req.preferredSeat
                          ? `Seat #${req.preferredSeat}`
                          : "Any open seat"}{" "}
                        · Mic
                      </div>
                    </div>
                    {isHostOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleDeclineGuest(req)}
                          className="px-2.5 h-8 rounded-full bg-white/12 text-[10px] font-bold text-white/80 cursor-pointer"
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
                      </>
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
