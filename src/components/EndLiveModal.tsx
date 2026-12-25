import { AlertTriangle, Power, X } from "lucide-react";

interface EndLiveModalProps {
  open: boolean;
  roomKind: "live" | "guest" | "party";
  onCancel: () => void;
  onConfirm: () => void;
}

const COPY = {
  live: {
    title: "End Live Broadcast?",
    body: "This will disconnect LiveKit, close your live broadcast, and return to Home.",
    confirm: "End Live",
  },
  guest: {
    title: "End Guest Room?",
    body: "This will disconnect LiveKit, close the multi-guest room, and return to Home.",
    confirm: "End Guest Room",
  },
  party: {
    title: "End Voice Party?",
    body: "This will disconnect LiveKit, close the party room, and return to Home.",
    confirm: "End Party",
  },
} as const;

export function EndLiveModal({ open, roomKind, onCancel, onConfirm }: EndLiveModalProps) {
  if (!open) return null;
  const copy = COPY[roomKind];

  return (
    <div className="absolute inset-0 z-[80] bg-black/70 backdrop-blur-[3px] flex items-center justify-center p-5 animate-fade-in">
      <div className="w-full max-w-[310px] rounded-[28px] bg-gradient-to-b from-[#4C148A] via-[#320E66] to-[#1D0640] border border-pink-300/35 p-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.65)] relative">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center text-white/80 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF2E93] to-[#9333EA] border border-white/30 flex items-center justify-center mx-auto mb-3 shadow-[0_0_24px_rgba(255,46,147,0.55)]">
          <AlertTriangle className="w-6 h-6 text-white" />
        </div>

        <h3 className="text-[16px] font-black text-white">{copy.title}</h3>
        <p className="text-[11px] leading-relaxed text-pink-100/80 mt-1.5 mb-5">{copy.body}</p>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 rounded-full bg-white/12 hover:bg-white/18 border border-white/20 text-xs font-bold text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="nexo-pink-btn h-10 rounded-full text-xs font-extrabold text-white cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <Power className="w-3.5 h-3.5" />
            {copy.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
