import { useState } from "react";
import { Video, Mic, Radio, Users, UserPlus, X } from "lucide-react";
import type { RoomLanguage, RoomSeatCount } from "../types/app";

interface BroadcastSheetProps {
  open: boolean;
  liveCount: number;
  onClose: () => void;
  onGoLive: () => void;
  onCreatePartyRoom: (
    title: string,
    language: RoomLanguage,
    type: "Audio Room" | "Video Room",
    seatCount: RoomSeatCount
  ) => void;
  onJoinAsGuest: () => void;
}

export function BroadcastSheet({
  open,
  liveCount,
  onClose,
  onGoLive,
  onCreatePartyRoom,
  onJoinAsGuest,
}: BroadcastSheetProps) {
  const [partyTitle, setPartyTitle] = useState("");
  const [partyLang, setPartyLang] = useState<RoomLanguage>("Urdu");
  const [partySeats, setPartySeats] = useState<RoomSeatCount>(8);

  if (!open) return null;

  const handleSubmitParty = (e: React.FormEvent) => {
    e.preventDefault();
    const title = partyTitle.trim() || `${partyLang} Voice Party (${partySeats} seats)`;
    onCreatePartyRoom(title, partyLang, "Audio Room", partySeats);
    setPartyTitle("");
    onClose();
  };

  return (
    <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-end animate-fade-in">
      <div className="flex-1" onClick={onClose} />
      <form
        onSubmit={handleSubmitParty}
        className="animate-sheet-in w-full max-h-[88dvh] overflow-y-auto no-scrollbar rounded-t-[28px] bg-gradient-to-b from-[#5A189A] via-[#3A1173] to-[#24094E] border-t border-white/25 p-5 space-y-3.5"
      >
        <div className="w-10 h-1 rounded-full bg-white/30 mx-auto -mt-1 mb-1" />
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-extrabold text-white">Broadcast &amp; Rooms</h3>
            <p className="text-[10px] text-pink-200/80">
              Start a video live, voice party room, or join as guest
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Go Live Broadcast action card */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onGoLive();
          }}
          className="w-full rounded-2xl p-3.5 flex items-center gap-3 text-left nexo-pink-btn border border-pink-200/45 cursor-pointer transition-transform active:scale-[0.98]"
        >
          <span className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
            <Video className="w-5 h-5 text-white" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-black tracking-wide text-white uppercase">
              Go Live Broadcast
            </div>
            <div className="text-[10px] text-white/90">
              Camera, mic, guest seats &amp; PK battle
            </div>
          </div>
          <Radio className="w-5 h-5 text-white/90 shrink-0" />
        </button>

        {/* 2. Join as Guest action card */}
        <button
          type="button"
          onClick={() => {
            onClose();
            onJoinAsGuest();
          }}
          className="w-full rounded-2xl p-3.5 flex items-center gap-3 text-left bg-white/12 hover:bg-white/18 border border-white/20 cursor-pointer transition-transform active:scale-[0.98]"
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#7B2CBF] to-[#FF2E93] flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5 text-white" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-black tracking-wide text-white">
              Join as Guest
            </div>
            <div className="text-[10px] text-pink-200/85">
              {liveCount > 0
                ? `${liveCount} live now — pick a room to request a guest seat`
                : "Browse live & voice rooms to request a guest seat"}
            </div>
          </div>
          <Users className="w-5 h-5 text-pink-200/90 shrink-0" />
        </button>

        {/* 3. Create Room · Voice Party 4/6/8/16 seats */}
        <div className="flex items-center gap-2 pt-0.5">
          <div className="h-px flex-1 bg-white/15" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-pink-200/85">
            Create Room · Voice Party
          </span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        <input
          value={partyTitle}
          onChange={(e) => setPartyTitle(e.target.value)}
          placeholder="Room name (e.g. Late Night Voice Party)"
          className="w-full h-10 px-4 rounded-xl bg-white/12 border border-white/20 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-[#FF5CA8]"
        />

        <div>
          <div className="text-[11px] font-semibold text-white/80 mb-1.5 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-pink-300" />
            Voice Party Seats
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {([4, 6, 8, 16] as RoomSeatCount[]).map((count) => (
              <button
                type="button"
                key={count}
                onClick={() => setPartySeats(count)}
                className={`py-2 rounded-xl text-[11px] font-extrabold cursor-pointer border tabular-nums ${
                  partySeats === count
                    ? "nexo-pink-btn border-pink-200/60 text-white"
                    : "bg-white/10 border-white/15 text-white/75"
                }`}
              >
                {count} Seats
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[11px] font-semibold text-white/80 mb-1.5">Room Language</div>
          <div className="grid grid-cols-4 gap-1.5">
            {(["Urdu", "Saraiki", "English", "Arabic"] as RoomLanguage[]).map((lang) => (
              <button
                type="button"
                key={lang}
                onClick={() => setPartyLang(lang)}
                className={`py-2 rounded-xl text-[11px] font-bold cursor-pointer border ${
                  partyLang === lang
                    ? "bg-[#FF2E93]/40 border-[#FF5CA8] text-white"
                    : "bg-white/10 border-white/15 text-white/75"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full h-11 rounded-full bg-gradient-to-r from-[#7B2CBF] via-[#A227B0] to-[#FF2E93] border border-white/25 text-sm font-extrabold text-white cursor-pointer shadow-lg shadow-purple-950/60 inline-flex items-center justify-center gap-2"
        >
          <Mic className="w-4 h-4" />
          Create Voice Party ({partySeats} Seats)
        </button>
      </form>
    </div>
  );
}
