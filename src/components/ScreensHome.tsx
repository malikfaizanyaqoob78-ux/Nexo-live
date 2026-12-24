import { useState } from "react";
import { Search, Bell, Eye, Radio, Mic, X } from "lucide-react";
import { COUNTRIES } from "../data/seedData";
import type {
  AppScreen,
  BannerItem,
  CountryCode,
  HomeTab,
  HostItem,
} from "../types/app";
import { CountryFlag, HostPortrait, PopularEventsBanner } from "./AvatarArt";

interface ScreensHomeProps {
  mode: "home" | "explore";
  activeTab: HomeTab;
  hosts: HostItem[];
  banner?: BannerItem;
  onTabChange: (tab: HomeTab) => void;
  onSelectHost: (host: HostItem) => void;
  onNavigate: (screen: AppScreen) => void;
  onOpenBroadcastSheet: () => void;
  onOpenNotifications: () => void;
}

const HOME_TABS: HomeTab[] = ["Nearby", "Popular", "Featured", "Explore"];

export function ScreensHome({
  mode,
  activeTab,
  hosts,
  banner,
  onTabChange,
  onSelectHost,
  onNavigate,
  onOpenBroadcastSheet,
  onOpenNotifications,
}: ScreensHomeProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCountry, setSelectedCountry] = useState<CountryCode | "ALL">("ALL");

  const effectiveTab: HomeTab = mode === "explore" ? "Explore" : activeTab;

  const filteredHosts = hosts.filter((h) => {
    const matchesQuery =
      !query.trim() ||
      h.name.toLowerCase().includes(query.toLowerCase()) ||
      h.country.toLowerCase().includes(query.toLowerCase()) ||
      h.roomTitle.toLowerCase().includes(query.toLowerCase());
    if (!matchesQuery) return false;
    if (selectedCountry !== "ALL" && h.countryCode !== selectedCountry) return false;
    if (mode === "explore" || effectiveTab === "Explore") return true;
    if (effectiveTab === "Popular") return h.viewers >= 180 || h.isTrending;
    if (effectiveTab === "Featured") return h.level >= 19;
    return true;
  });

  const trendingHosts = hosts.filter((h) =>
    selectedCountry === "ALL" ? h.isTrending : h.countryCode === selectedCountry
  );

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-hidden relative">
      {/* Top Header */}
      <header className="px-4 pt-4 pb-2 flex items-center justify-between shrink-0">
        <button
          onClick={() => {
            setSelectedCountry("ALL");
            onTabChange("Nearby");
            onNavigate("home");
          }}
          className="flex items-center gap-2 text-[21px] font-extrabold tracking-tight text-white cursor-pointer"
        >
          <span className="w-8 h-8 rounded-[10px] overflow-hidden border border-pink-300/40 shadow-[0_0_14px_rgba(255,46,147,0.45)] shrink-0">
            <img
              src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
              alt="NEXO Live"
              className="w-full h-full object-cover scale-[1.18]"
            />
          </span>
          <span>
            NEXO <span className="text-[#FF5CA8]">Live</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search hosts"
            className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
          <button
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-[#FF2E93] absolute top-1.5 right-2" />
          </button>
        </div>
      </header>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="px-4 pb-2 shrink-0 animate-fade-in">
          <div className="flex items-center gap-2 h-10 px-3.5 rounded-full bg-white/15 border border-white/20">
            <Search className="w-4 h-4 text-white/70 shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search live hosts, rooms or countries..."
              className="w-full bg-transparent text-xs text-white placeholder:text-white/55 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Tabs row: Nearby / Popular / Featured / Explore */}
      <div className="px-4 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        {HOME_TABS.map((tab) => {
          const active = effectiveTab === tab;
          return (
            <button
              key={tab}
              onClick={() => {
                onTabChange(tab);
                onNavigate(tab === "Explore" ? "explore" : "home");
              }}
              className={`px-4 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                active
                  ? "nexo-pink-btn text-white"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Scrollable Feed */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-3.5 pb-24">
        {/* POPULAR EVENTS banner right on Home screen */}
        {mode === "home" && banner?.active !== false && !query && (
          <div className="mb-3">
            <PopularEventsBanner
              title={banner?.title || "POPULAR EVENTS"}
              subtitle={banner?.subtitle}
              onClick={() => onNavigate("rooms")}
            />
          </div>
        )}

        {/* Screen 4: Countries & regions section when Explore tab is active */}
        {(mode === "explore" || effectiveTab === "Explore") && (
          <section className="mb-4">
            <div className="flex items-center justify-between mb-2.5 px-0.5">
              <h2 className="text-[15px] font-bold text-white">Countries &amp; regions</h2>
              <button
                onClick={() => setSelectedCountry("ALL")}
                className="text-[12px] font-medium text-white/75 hover:text-white cursor-pointer"
              >
                {selectedCountry === "ALL" ? "See All" : "Show All"}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {COUNTRIES.map((country) => {
                const isSelected = selectedCountry === country.code;
                return (
                  <button
                    key={country.code}
                    onClick={() =>
                      setSelectedCountry((prev) => (prev === country.code ? "ALL" : country.code))
                    }
                    className={`flex items-center gap-1.5 px-2.5 py-2.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer border ${
                      isSelected
                        ? "bg-[#FF2E93]/35 border-[#FF5CA8] text-white shadow-md shadow-pink-900/40"
                        : "bg-white/12 border-white/15 text-white/95 hover:bg-white/18"
                    }`}
                  >
                    <CountryFlag code={country.code} className="w-4 h-3 rounded-[2px]" />
                    <span className="truncate">{country.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-5 mb-2.5 px-0.5">
              <h2 className="text-[15px] font-bold text-white">
                {selectedCountry === "ALL"
                  ? "Trending"
                  : `Trending · ${COUNTRIES.find((c) => c.code === selectedCountry)?.name}`}
              </h2>
              <button
                onClick={() => onNavigate("realmatch")}
                className="text-[12px] font-medium text-pink-200 hover:text-white cursor-pointer"
              >
                Realmatch
              </button>
            </div>
          </section>
        )}

        {/* Live Host Cards 2-Column Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {(mode === "explore" || effectiveTab === "Explore"
            ? trendingHosts.length > 0
              ? trendingHosts
              : filteredHosts
            : filteredHosts
          ).map((host) => (
            <button
              key={host.id}
              onClick={() => onSelectHost(host)}
              className="relative aspect-[3/4] rounded-[20px] overflow-hidden text-left group cursor-pointer shadow-lg shadow-purple-950/50 border border-white/15 active:scale-[0.98] transition-transform"
            >
              <HostPortrait portrait={host.portrait} avatarUrl={host.avatarUrl} alt={host.name} />

              {/* Top-left country flag */}
              <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/38 backdrop-blur-sm px-1.5 py-0.5 rounded-full border border-white/15">
                <CountryFlag code={host.countryCode} className="w-3.5 h-2.5 rounded-[2px]" />
              </div>

              {/* Top-right viewer count pill */}
              <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/42 backdrop-blur-sm px-2 py-0.5 rounded-full border border-white/15 text-[10px] font-semibold text-white tabular-nums">
                <Eye className="w-2.5 h-2.5 text-pink-300" />
                {host.viewers >= 1000 ? `${(host.viewers / 1000).toFixed(1)}K` : host.viewers}
              </div>

              {/* Bottom gradient scrim */}
              <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#1B0739]/95 via-[#1B0739]/55 to-transparent" />

              {/* Bottom chips & host info */}
              <div className="absolute inset-x-2 bottom-2.5">
                <div className="flex items-center gap-1 mb-1">
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[9px] font-extrabold text-[#2B0C4A] tabular-nums">
                    LV {host.level}
                  </span>
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-white/18 backdrop-blur-sm text-[9px] font-semibold text-white">
                    <Radio className="w-2.5 h-2.5 text-[#FF5CA8]" />
                    {host.roomType === "Video Room" ? "Video Room" : "Audio Room"}
                  </span>
                </div>
                <div className="text-[13px] font-bold text-white leading-tight truncate">
                  {host.name}
                </div>
                <div className="text-[10px] text-white/75 truncate">{host.roomTitle}</div>
              </div>
            </button>
          ))}
        </div>

        {filteredHosts.length === 0 && (
          <div className="nexo-card-glass rounded-3xl px-5 py-14 text-center mt-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-white/12 border border-white/15 flex items-center justify-center mb-3">
              <Radio className="w-7 h-7 text-pink-300" />
            </div>
            <div className="text-[15px] font-extrabold text-white">No one is live yet</div>
            <p className="text-[11px] text-white/68 mt-1 max-w-[220px] mx-auto">
              Be the first to start a live stream or create a party room.
            </p>
            <button
              type="button"
              onClick={onOpenBroadcastSheet}
              className="nexo-pink-btn mt-4 px-5 h-9 rounded-full text-xs font-bold text-white cursor-pointer"
            >
              Go Live
            </button>
          </div>
        )}
      </div>

      {/* Floating round pink MIC button bottom right above bottom navigation */}
      {mode === "home" && (
        <button
          type="button"
          onClick={onOpenBroadcastSheet}
          aria-label="Broadcast & Rooms"
          className="absolute right-3.5 bottom-[86px] z-30 flex flex-col items-center gap-1 cursor-pointer group"
        >
          <span className="nexo-pink-btn w-[52px] h-[52px] rounded-full flex items-center justify-center text-white border-2 border-white/40 group-hover:scale-105 transition-transform">
            <Mic className="w-6 h-6" />
          </span>
          <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[9px] font-extrabold text-white whitespace-nowrap shadow-md">
            Go Live
          </span>
        </button>
      )}
    </div>
  );
}
