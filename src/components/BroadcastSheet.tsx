import { useState } from "react";
import {
  Video,
  UserPlus,
  Users,
  X,
  Check,
  ChevronRight,
  Pencil,
  Dices,
  ArrowRight,
} from "lucide-react";
import type { RoomLanguage, RoomSeatCount } from "../types/app";

type SheetMode = "guest" | "party" | "live";

interface BroadcastSheetProps {
  open: boolean;
  onClose: () => void;
  onCreateGuestRoom: (title: string) => void;
  onCreatePartyRoom: (
    title: string,
    language: RoomLanguage,
    type: "Audio Room" | "Video Room",
    seatCount: RoomSeatCount
  ) => void;
  onStartGoLive: (title: string) => void;
}

const SUGGESTED_NAMES: Record<SheetMode, string[]> = {
  guest: ["Multi-Guest Hangout", "Late Night Video Chat", "VIP Guest Stage", "Live Talk Show"],
  party: ["Chill Vibes & Music", "Late Night Talks", "Midnight Vibes", "Golden Mic Party"],
  live: ["Live Now Special", "PK Battle Arena", "Music & Chill Live", "Q&A With Friends"],
};

export function BroadcastSheet({
  open,
  onClose,
  onCreateGuestRoom,
  onCreatePartyRoom,
  onStartGoLive,
}: BroadcastSheetProps) {
  const [selectedMode, setSelectedMode] = useState<SheetMode>("live");
  const [roomName, setRoomName] = useState("");
  const [partyLang, setPartyLang] = useState<RoomLanguage>("Urdu");
  const [partySeats, setPartySeats] = useState<RoomSeatCount>(8);

  if (!open) return null;

  const handleDice = () => {
    const list = SUGGESTED_NAMES[selectedMode];
    const next = list[Math.floor(Math.random() * list.length)];
    setRoomName(next.slice(0, 30));
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const fallbackTitle =
      selectedMode === "guest"
        ? "Guest Live Room"
        : selectedMode === "party"
        ? `${partyLang} Voice Party`
        : "NEXO Live Broadcast";
    const finalTitle = (roomName.trim() || fallbackTitle).slice(0, 30);

    onClose();
    if (selectedMode === "guest") {
      onCreateGuestRoom(finalTitle);
    } else if (selectedMode === "party") {
      onCreatePartyRoom(finalTitle, partyLang, "Audio Room", partySeats);
    } else {
      onStartGoLive(finalTitle);
    }
    setRoomName("");
  };

  const options: Array<{
    id: SheetMode;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    iconBg: string;
  }> = [
    {
      id: "guest",
      title: "Create Guest",
      subtitle: "Host + 8 guest video boxes (no PK)",
      icon: <UserPlus className="w-5 h-5 text-white" />,
      iconBg: "from-[#7C3AED] to-[#A855F7]",
    },
    {
      id: "party",
      title: "Create Party",
      subtitle: "Voice hangout with 4 / 6 / 8 / 16 seats",
      icon: <Users className="w-5 h-5 text-white" />,
      iconBg: "from-[#FF2E93] to-[#F97316]",
    },
    {
      id: "live",
      title: "Go Live",
      subtitle: "Stream live with PK Battle in real time",
      icon: <Video className="w-5 h-5 text-white" />,
      iconBg: "from-[#9333EA] to-[#FF2E93]",
    },
  ];

  return (
    <div className="absolute inset-0 z-50 bg-black/65 backdrop-blur-[3px] flex items-end animate-fade-in">
      <div className="flex-1" onClick={onClose} />
      <form
        onSubmit={handleStart}
        className="animate-sheet-in w-full max-h-[90dvh] overflow-y-auto no-scrollbar rounded-t-[30px] bg-gradient-to-b from-[#FAF5FF] via-[#F3E8FF] to-[#FCE7F3] text-[#1E0B3A] border-t border-white/80 px-5 pt-3 pb-6 shadow-[0_-16px_50px_rgba(36,9,78,0.55)] space-y-3"
      >
        {/* Drag handle */}
        <div className="w-11 h-1.5 rounded-full bg-purple-300/80 mx-auto" />

        {/* Header matching design mockup */}
        <div className="flex items-start justify-between gap-2 pt-1">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <h3 className="text-[22px] font-black tracking-tight text-[#1E0B3A] leading-none">
              Go Live
            </h3>
            <span className="text-[20px] font-bold italic text-[#EC2C8C] leading-none">
              your way
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] leading-tight text-right text-[#6B4E8E] font-semibold">
              Choose how you
              <br />
              want to connect
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full bg-purple-200/70 hover:bg-purple-200 flex items-center justify-center text-[#3B1768] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Separate Options: Create Guest / Create Party / Go Live */}
        <div className="space-y-2.5 pt-1">
          {options.map((opt) => {
            const active = selectedMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedMode(opt.id)}
                className={`w-full rounded-2xl p-3 flex items-center gap-3 text-left transition-all cursor-pointer border-2 ${
                  active
                    ? "bg-gradient-to-r from-[#F3E8FF] via-white to-[#FCE7F3] border-[#9333EA] shadow-[0_6px_22px_rgba(147,51,234,0.25)]"
                    : "bg-white/85 border-purple-200/70 hover:border-purple-300"
                }`}
              >
                <span
                  className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${opt.iconBg} flex items-center justify-center shrink-0 shadow-md`}
                >
                  {opt.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[15px] font-extrabold text-[#1E0B3A] leading-tight">
                    {opt.title}
                  </div>
                  <div className="text-[11px] text-[#6B4E8E] mt-0.5 truncate">{opt.subtitle}</div>
                </div>
                {active ? (
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#9333EA] to-[#FF2E93] flex items-center justify-center text-white shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-purple-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Party-only Seats & Language selectors */}
        {selectedMode === "party" && (
          <div className="rounded-2xl bg-white/75 border border-purple-200/75 p-3 space-y-2.5">
            <div>
              <div className="text-[11px] font-extrabold text-[#3B1768] mb-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#EC2C8C]" />
                Voice Party Seats
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([4, 6, 8, 16] as RoomSeatCount[]).map((count) => (
                  <button
                    type="button"
                    key={count}
                    onClick={() => setPartySeats(count)}
                    className={`py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer border tabular-nums ${
                      partySeats === count
                        ? "bg-gradient-to-r from-[#9333EA] to-[#FF2E93] border-transparent text-white shadow-sm"
                        : "bg-purple-50 border-purple-200 text-[#4B237A]"
                    }`}
                  >
                    {count} Seats
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-extrabold text-[#3B1768] mb-1.5">Room Language</div>
              <div className="grid grid-cols-4 gap-1.5">
                {(["Urdu", "Saraiki", "English", "Arabic"] as RoomLanguage[]).map((lang) => (
                  <button
                    type="button"
                    key={lang}
                    onClick={() => setPartyLang(lang)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border ${
                      partyLang === lang
                        ? "bg-[#EC2C8C] border-transparent text-white"
                        : "bg-purple-50 border-purple-200 text-[#4B237A]"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Room Name Input matching design mockup */}
        <div className="space-y-1.5 pt-0.5">
          <label className="text-[12px] font-extrabold text-[#1E0B3A] block">Room Name</label>
          <div className="h-11 rounded-2xl bg-white border border-purple-200 px-3 flex items-center gap-2 focus-within:border-[#9333EA] focus-within:ring-2 focus-within:ring-purple-300/40">
            <Pencil className="w-4 h-4 text-[#9333EA] shrink-0" />
            <input
              value={roomName}
              onChange={(e) => setRoomName(e.target.value.slice(0, 30))}
              placeholder="Write room name"
              maxLength={30}
              className="flex-1 bg-transparent text-[13px] font-semibold text-[#1E0B3A] placeholder:text-[#9D84BA] focus:outline-none min-w-0"
            />
            <button
              type="button"
              onClick={handleDice}
              aria-label="Suggest room name"
              className="text-purple-400 hover:text-[#9333EA] cursor-pointer shrink-0"
            >
              <Dices className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold text-[#9D84BA] tabular-nums shrink-0">
              {roomName.length}/30
            </span>
          </div>
        </div>

        {/* Glowing Pink Start → Button */}
        <button
          type="submit"
          className="w-full h-12 rounded-full bg-gradient-to-r from-[#FF2E93] via-[#EC2C8C] to-[#9333EA] text-white text-[15px] font-black tracking-wide shadow-[0_10px_28px_rgba(236,44,140,0.45)] cursor-pointer inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
        >
          <span>Start</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <p className="text-center text-[10px] text-[#7A5E9E] leading-none pt-0.5">
          By continuing you agree to NEXO Live{" "}
          <span className="text-[#EC2C8C] font-semibold">Community Guidelines</span>
        </p>
      </form>
    </div>
  );
}
