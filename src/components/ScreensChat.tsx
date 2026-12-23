import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronLeft,
  MoreVertical,
  Send,
  Mic,
  Smile,
  Gift,
  Video,
  Sparkles,
} from "lucide-react";
import { ACTIVE_AVATARS } from "../data/seedData";
import type { AppScreen, ConversationThread } from "../types/app";
import { HostPortrait } from "./AvatarArt";

interface MessagesListScreenProps {
  threads: ConversationThread[];
  onNavigate: (screen: AppScreen) => void;
  onSelectThread: (threadId: string) => void;
}

export function MessagesListScreen({
  threads,
  onNavigate,
  onSelectThread,
}: MessagesListScreenProps) {
  const [search, setSearch] = useState("");

  const filtered = threads.filter(
    (t) =>
      !search.trim() ||
      t.participantName.toLowerCase().includes(search.toLowerCase()) ||
      t.lastMessage.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
      {/* Top toggle: Realmatch / Messages */}
      <header className="px-4 pt-4 pb-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("realmatch")}
            className="px-3 py-1.5 rounded-full text-[13px] font-semibold text-white/80 hover:text-white cursor-pointer"
          >
            Realmatch
          </button>
          <button
            onClick={() => onNavigate("messages")}
            className="nexo-pink-btn px-4 py-1.5 rounded-full text-[13px] font-bold text-white cursor-pointer"
          >
            Messages
          </button>
        </div>

        <button
          onClick={() => onNavigate("explore")}
          aria-label="Filter messages"
          className="w-9 h-9 rounded-full bg-white/14 border border-white/15 flex items-center justify-center cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-24">
        {/* Search bar */}
        <div className="h-10 rounded-full bg-white/14 border border-white/18 px-3.5 flex items-center gap-2 mb-4">
          <Search className="w-4 h-4 text-white/65 shrink-0" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search here..."
            className="w-full bg-transparent text-xs text-white placeholder:text-white/55 focus:outline-none"
          />
        </div>

        {/* Horizontal row of active avatars */}
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-3 mb-2">
          {ACTIVE_AVATARS.map((person) => (
            <button
              key={person.name}
              onClick={() => onSelectThread(threads[1]?.id || threads[0].id)}
              className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <div className="relative">
                <div className="w-[54px] h-[54px] rounded-full overflow-hidden border-2 border-[#FF5CA8]">
                  <HostPortrait portrait={person.portrait} alt={person.name} variant="circle" />
                </div>
                <span className="absolute bottom-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#5D1A98]" />
              </div>
              <span className="text-[11px] font-medium text-white/90">{person.name}</span>
            </button>
          ))}
        </div>

        {/* Message header */}
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[16px] font-bold text-white">Message</h2>
          <button
            onClick={() => setSearch("")}
            className="text-[12px] font-medium text-white/75 hover:text-white cursor-pointer"
          >
            View all
          </button>
        </div>

        {/* Conversation rows */}
        <div className="space-y-1.5">
          {filtered.map((thread) => (
            <button
              key={thread.id}
              onClick={() => onSelectThread(thread.id)}
              className="w-full flex items-center gap-3 px-2 py-2.5 rounded-2xl hover:bg-white/10 transition-colors text-left cursor-pointer"
            >
              <div className="relative shrink-0">
                {thread.isOfficial ? (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF2E93] to-[#7B2CBF] border border-white/30 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-white/25">
                    <HostPortrait
                      portrait={thread.portrait}
                      alt={thread.participantName}
                      variant="circle"
                    />
                  </div>
                )}
                {thread.isOnline && !thread.isOfficial && (
                  <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#5A1896]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-white truncate">
                    {thread.participantName}
                  </span>
                  <span className="text-[10px] text-white/60 shrink-0 tabular-nums">
                    {thread.timeLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <span className="text-[12px] text-white/72 truncate">
                    {thread.lastMessage}
                  </span>
                  {thread.unreadCount > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF2E93] text-[10px] font-bold text-white flex items-center justify-center shrink-0 tabular-nums">
                      {thread.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface ChatScreenProps {
  thread: ConversationThread;
  onBack: () => void;
  onSendMessage: (threadId: string, text: string) => void;
  onStartVideoCall: () => void;
  onOpenGift: () => void;
}

export function ChatScreen({
  thread,
  onBack,
  onSendMessage,
  onStartVideoCall,
  onOpenGift,
}: ChatScreenProps) {
  const [draft, setDraft] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(thread.id, draft.trim());
    setDraft("");
  };

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden">
      {/* Header */}
      <header className="px-3.5 pt-4 pb-3 flex items-center justify-between border-b border-white/12 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onBack}
            aria-label="Back to messages"
            className="w-9 h-9 rounded-full bg-white/12 flex items-center justify-center cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="w-10 h-10 rounded-full overflow-hidden border border-white/30 shrink-0">
            {thread.isOfficial ? (
              <div className="w-full h-full bg-gradient-to-br from-[#FF2E93] to-[#7B2CBF] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            ) : (
              <HostPortrait portrait={thread.portrait} alt={thread.participantName} variant="circle" />
            )}
          </div>

          <div className="min-w-0">
            <div className="text-[14px] font-bold text-white truncate">
              {thread.participantName}
            </div>
            <div className="text-[11px] text-emerald-300 font-medium">
              {thread.isOnline ? "Online" : "Offline"}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!thread.isOfficial && (
            <button
              onClick={onStartVideoCall}
              aria-label="Video call"
              className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center text-white cursor-pointer"
            >
              <Video className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onOpenGift}
            aria-label="Send gift"
            className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center text-pink-300 cursor-pointer"
          >
            <Gift className="w-4 h-4" />
          </button>
          <button
            onClick={onBack}
            aria-label="More options"
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 cursor-pointer"
          >
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 space-y-3">
        <div className="flex justify-center">
          <span className="px-3 py-1 rounded-full bg-white/14 text-[10px] font-semibold text-white/80">
            Today
          </span>
        </div>

        {thread.messages.map((msg) => {
          const isMe = msg.from === "me";
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
              <div
                className={`max-w-[78%] px-4 py-2.5 text-[13px] leading-relaxed shadow-md ${
                  msg.isGift
                    ? "rounded-2xl bg-gradient-to-r from-[#FF2E93] to-amber-500 text-white font-bold"
                    : isMe
                    ? "rounded-2xl rounded-br-sm bg-gradient-to-r from-[#FF2E93] to-[#FF5CA8] text-white"
                    : "rounded-2xl rounded-bl-sm bg-white/18 backdrop-blur-md border border-white/12 text-white"
                }`}
              >
                {msg.isGift ? `${msg.giftEmoji} Sent ${msg.giftName}!` : msg.text}
              </div>
              <span className="text-[10px] text-white/55 mt-1 px-1 tabular-nums">{msg.time}</span>
            </div>
          );
        })}
      </div>

      {/* Bottom Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="px-3.5 pt-2 pb-4 border-t border-white/10 bg-[#2C0F69]/60 backdrop-blur-md flex items-center gap-2 shrink-0"
      >
        <div className="flex-1 h-11 rounded-full bg-white/14 border border-white/18 px-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDraft((d) => `${d}😊`)}
            className="text-white/75 hover:text-white cursor-pointer"
            aria-label="Insert emoji"
          >
            <Smile className="w-4 h-4" />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message..."
            className="w-full bg-transparent text-[13px] text-white placeholder:text-white/55 focus:outline-none"
          />
          <Mic className="w-4 h-4 text-white/65 shrink-0" />
        </div>
        <button
          type="submit"
          aria-label="Send message"
          className="nexo-pink-btn w-11 h-11 rounded-full flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
