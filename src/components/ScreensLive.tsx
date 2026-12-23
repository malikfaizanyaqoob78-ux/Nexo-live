import { useEffect, useRef, useState } from "react";
import {
  X,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Gift,
  Send,
  PhoneOff,
  Eye,
  Heart,
  Radio,
} from "lucide-react";
import { agoraManager } from "../services/agoraService";
import type { HostItem, RoomChatMessage, UserProfile } from "../types/app";
import { HostPortrait } from "./AvatarArt";

interface LiveBroadcastScreenProps {
  mode: "go-live" | "video-call";
  host: HostItem;
  currentUser: UserProfile;
  messages: RoomChatMessage[];
  onSendMessage: (text: string) => void;
  onOpenGift: (host: HostItem) => void;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function LiveBroadcastScreen({
  mode,
  host,
  currentUser,
  messages,
  onSendMessage,
  onOpenGift,
  onClose,
  onToast,
}: LiveBroadcastScreenProps) {
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [statusText, setStatusText] = useState("Connecting...");
  const [isAgoraReal, setIsAgoraReal] = useState(false);
  const [draft, setDraft] = useState("");
  const [likes, setLikes] = useState(host.likes);

  useEffect(() => {
    let mounted = true;
    agoraManager
      .joinChannel({
        channel: mode === "go-live" ? `live_${currentUser.nexoId}` : host.channelName,
        role: mode === "go-live" ? "host" : "call",
        enableVideo: true,
        videoContainer: videoContainerRef.current,
        videoElement: videoElRef.current,
      })
      .then((res) => {
        if (!mounted) return;
        setIsAgoraReal(res.mode === "agora");
        setStatusText(res.mode === "agora" ? "Agora Live" : "Preview Studio");
      })
      .catch(() => {
        if (!mounted) return;
        setStatusText("Preview Studio");
      });

    return () => {
      mounted = false;
      void agoraManager.leaveChannel();
    };
  }, [mode, host.channelName, currentUser.nexoId]);

  const toggleMic = async () => {
    const next = !micMuted;
    setMicMuted(next);
    await agoraManager.setMicMuted(next);
  };

  const toggleCam = async () => {
    const next = !camOff;
    setCamOff(next);
    await agoraManager.setCameraOff(next);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft.trim());
    setDraft("");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1D0840] text-white flex flex-col">
      {/* Live Video Layer */}
      <div ref={videoContainerRef} className="absolute inset-0">
        {!isAgoraReal && (
          <>
            <HostPortrait
              portrait={mode === "go-live" ? currentUser.portrait : host.portrait}
              avatarUrl={mode === "go-live" ? currentUser.avatarUrl : host.avatarUrl}
              alt={mode === "go-live" ? currentUser.name : host.name}
            />
            <video
              ref={videoElRef}
              muted
              playsInline
              className={`absolute inset-0 w-full h-full object-cover ${
                camOff ? "opacity-0" : "opacity-100"
              }`}
            />
          </>
        )}
      </div>

      {/* Gradient readability scrims */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent pointer-events-none" />
      <div className="absolute inset-x-0 bottom-0 h-60 bg-gradient-to-t from-[#190535]/95 via-[#190535]/55 to-transparent pointer-events-none" />

      {/* Top Overlay Header */}
      <header className="relative z-10 px-3.5 pt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 bg-black/42 backdrop-blur-md border border-white/15 rounded-full pl-1.5 pr-3 py-1">
          <div className="w-8 h-8 rounded-full overflow-hidden border border-pink-400">
            <HostPortrait
              portrait={mode === "go-live" ? currentUser.portrait : host.portrait}
              alt={host.name}
              variant="circle"
            />
          </div>
          <div>
            <div className="text-[12px] font-bold leading-tight">
              {mode === "go-live" ? currentUser.name : host.name}
            </div>
            <div className="text-[10px] text-pink-200 flex items-center gap-1">
              <Radio className="w-2.5 h-2.5 text-[#FF2E93]" />
              {statusText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {mode === "go-live" && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 border border-white/15 text-[11px] font-semibold tabular-nums">
              <Eye className="w-3 h-3 text-pink-300" />
              {host.viewers}
            </span>
          )}
          <button
            onClick={onClose}
            aria-label="End live session"
            className="w-9 h-9 rounded-full bg-black/45 border border-white/20 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Center subtle hint for 1-on-1 call */}
      {mode === "video-call" && (
        <div className="relative z-10 px-4 pt-3 flex justify-center">
          <span className="px-3 py-1 rounded-full bg-black/38 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white/90">
            {isAgoraReal ? "Encrypted Agora 1-on-1 Call" : "Video Call Preview · Ready for Agora"}
          </span>
        </div>
      )}

      {/* Spacer + Live Chat Feed */}
      <div className="relative z-10 flex-1 flex flex-col justify-end px-3.5 pb-2 overflow-hidden">
        {mode === "go-live" && (
          <div className="max-h-[165px] overflow-y-auto no-scrollbar space-y-1.5 mb-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className="self-start inline-block rounded-2xl px-3 py-1.5 bg-black/38 backdrop-blur-sm text-[12px] text-white"
              >
                <span className="font-bold text-pink-300 mr-1.5">{m.sender}:</span>
                {m.text}
              </div>
            ))}
          </div>
        )}

        {/* Controls */}
        {mode === "video-call" ? (
          <div className="pb-5 flex items-center justify-center gap-4">
            <button
              onClick={toggleMic}
              className={`w-12 h-12 rounded-full border flex items-center justify-center cursor-pointer ${
                micMuted ? "bg-rose-500/60 border-rose-200" : "bg-black/45 border-white/25"
              }`}
              aria-label="Toggle mic"
            >
              {micMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={toggleCam}
              className={`w-12 h-12 rounded-full border flex items-center justify-center cursor-pointer ${
                camOff ? "bg-rose-500/60 border-rose-200" : "bg-black/45 border-white/25"
              }`}
              aria-label="Toggle camera"
            >
              {camOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </button>
            <button
              onClick={() => onOpenGift(host)}
              className="nexo-pink-btn w-12 h-12 rounded-full flex items-center justify-center border border-white/30 cursor-pointer"
              aria-label="Send gift"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="w-13 h-13 rounded-full bg-rose-600 hover:bg-rose-500 flex items-center justify-center border-2 border-white/30 cursor-pointer"
              aria-label="End call"
            >
              <PhoneOff className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSend} className="pb-3 flex items-center gap-2">
            <div className="flex-1 h-10 rounded-full bg-black/40 backdrop-blur-md border border-white/20 px-3 flex items-center gap-2">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Say something live..."
                className="w-full bg-transparent text-xs text-white placeholder:text-white/60 focus:outline-none"
              />
              <button type="submit" aria-label="Send live chat" className="text-pink-300 cursor-pointer">
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={toggleMic}
              aria-label="Toggle mic"
              className="w-10 h-10 rounded-full bg-black/40 border border-white/20 flex items-center justify-center cursor-pointer"
            >
              {micMuted ? <MicOff className="w-4 h-4 text-rose-300" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleCam}
              aria-label="Toggle camera"
              className="w-10 h-10 rounded-full bg-black/40 border border-white/20 flex items-center justify-center cursor-pointer"
            >
              {camOff ? <VideoOff className="w-4 h-4 text-rose-300" /> : <Video className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setLikes((l) => l + 1);
                onToast(`Sent heart (${likes + 1})`);
              }}
              aria-label="Send heart"
              className="w-10 h-10 rounded-full bg-black/40 border border-white/20 flex items-center justify-center text-pink-400 cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-pink-400" />
            </button>
            <button
              type="button"
              onClick={() => onOpenGift(host)}
              aria-label="Send gift"
              className="nexo-pink-btn w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer"
            >
              <Gift className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
