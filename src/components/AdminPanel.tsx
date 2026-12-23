import { useState } from "react";
import {
  ArrowLeft,
  Users,
  Radio,
  Gift,
  Coins,
  Image as ImageIcon,
  AlertTriangle,
  Wallet,
  Plus,
  Trash2,
  Check,
  X,
  Building2,
  Store,
  ShieldCheck,
} from "lucide-react";
import type {
  AgencyItem,
  BannerItem,
  CoinPackage,
  CoinSellerItem,
  GiftItem,
  HostItem,
  ReportItem,
  UserProfile,
  WalletTransaction,
} from "../types/app";

interface AdminPanelProps {
  user: UserProfile;
  hosts: HostItem[];
  agencies: AgencyItem[];
  coinSellers: CoinSellerItem[];
  gifts: GiftItem[];
  coinPackages: CoinPackage[];
  transactions: WalletTransaction[];
  banners: BannerItem[];
  reports: ReportItem[];
  onClose: () => void;
  onAddGift: (gift: Omit<GiftItem, "id">) => void;
  onAddCoinPackage: (pkg: Omit<CoinPackage, "id">) => void;
  onUpdateBanner: (banner: BannerItem) => void;
  onUpdateTxStatus: (txId: string, status: WalletTransaction["status"]) => void;
  onUpdateReportStatus: (reportId: string, status: ReportItem["status"]) => void;
  onDeleteRoom: (hostId: string) => void;
  onAddBonusCoins: (amount: number) => void;
  onToast: (msg: string) => void;
}

type AdminTab =
  | "overview"
  | "rooms"
  | "gifts"
  | "packages"
  | "banners"
  | "transactions"
  | "reports"
  | "agencies";

export function AdminPanel({
  user,
  hosts,
  agencies,
  coinSellers,
  gifts,
  coinPackages,
  transactions,
  banners,
  reports,
  onClose,
  onAddGift,
  onAddCoinPackage,
  onUpdateBanner,
  onUpdateTxStatus,
  onUpdateReportStatus,
  onDeleteRoom,
  onAddBonusCoins,
  onToast,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [newGiftName, setNewGiftName] = useState("");
  const [newGiftPrice, setNewGiftPrice] = useState("150");
  const [newGiftEmoji, setNewGiftEmoji] = useState("💎");
  const [newPkgCoins, setNewPkgCoins] = useState("5000");
  const [newPkgBonus, setNewPkgBonus] = useState("800");
  const [newPkgPrice, setNewPkgPrice] = useState("$39.99");

  const mainBanner = banners[0] || {
    id: "banner_main",
    title: "POPULAR EVENTS",
    subtitle: "Join global PK battles & Urdu/Saraiki voice nights",
    active: true,
  };
  const [bannerTitle, setBannerTitle] = useState(mainBanner.title);
  const [bannerSubtitle, setBannerSubtitle] = useState(mainBanner.subtitle);

  const pendingWithdraws = transactions.filter((t) => t.status === "Pending").length;
  const openReports = reports.filter((r) => r.status === "Open").length;

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "rooms", label: "Hosts & Rooms", icon: <Radio className="w-4 h-4" /> },
    { id: "gifts", label: "Gifts", icon: <Gift className="w-4 h-4" /> },
    { id: "packages", label: "Coin Packages", icon: <Coins className="w-4 h-4" /> },
    { id: "banners", label: "Banners", icon: <ImageIcon className="w-4 h-4" /> },
    { id: "transactions", label: "Withdrawals & Tx", icon: <Wallet className="w-4 h-4" /> },
    { id: "reports", label: "Reports", icon: <AlertTriangle className="w-4 h-4" /> },
    { id: "agencies", label: "Agencies & Sellers", icon: <Building2 className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#1B073A] text-white flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar */}
      <aside className="md:w-[240px] bg-gradient-to-b from-[#4B1484] to-[#260952] border-b md:border-b-0 md:border-r border-white/15 p-4 flex flex-col shrink-0">
        <div className="flex items-center justify-between md:mb-5">
          <div>
            <div className="text-lg font-extrabold tracking-tight">NEXO Admin</div>
            <div className="text-[11px] text-pink-200/80">Web Control Panel</div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            App
          </button>
        </div>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar pt-3 md:pt-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                tab === item.id
                  ? "nexo-pink-btn text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:block mt-auto pt-4 border-t border-white/12 text-[11px] text-white/60">
          Synced live with all 10 Firestore collections
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 overflow-y-auto p-5 md:p-7 bg-[radial-gradient(circle_at_top_right,#5E1694_0%,#210845_55%,#16052F_100%)]">
        {tab === "overview" && (
          <div className="space-y-6 max-w-5xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold">Dashboard Overview</h1>
                <p className="text-xs text-white/70 mt-0.5">
                  Manage live rooms, users, gifts, coin packs, banners, withdrawals &amp; reports
                </p>
              </div>
              <button
                onClick={() => {
                  onAddBonusCoins(1000);
                  onToast("Added 1,000 bonus coins to active user");
                }}
                className="nexo-pink-btn px-4 py-2 rounded-full text-xs font-bold cursor-pointer"
              >
                +1,000 Coins to User
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                { label: "Active User Coins", value: user.coins.toLocaleString(), icon: <Coins className="w-4 h-4 text-amber-300" /> },
                { label: "Live Hosts / Rooms", value: String(hosts.length), icon: <Radio className="w-4 h-4 text-pink-300" /> },
                { label: "Pending Withdraws", value: String(pendingWithdraws), icon: <Wallet className="w-4 h-4 text-sky-300" /> },
                { label: "Open Reports", value: String(openReports), icon: <AlertTriangle className="w-4 h-4 text-rose-300" /> },
              ].map((stat) => (
                <div key={stat.label} className="nexo-card-glass rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] text-white/70">{stat.label}</span>
                    {stat.icon}
                  </div>
                  <div className="text-2xl font-extrabold tabular-nums">{stat.value}</div>
                </div>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="nexo-card-glass rounded-2xl p-4">
                <h2 className="text-sm font-bold mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4 text-pink-300" />
                  10 Firestore Collections
                </h2>
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    "users",
                    "hosts",
                    "agencies",
                    "coin_sellers",
                    "gifts",
                    "coin_packages",
                    "transactions",
                    "banners",
                    "reports",
                    "rooms",
                  ].map((c) => (
                    <span
                      key={c}
                      className="px-2.5 py-1 rounded-full bg-white/12 border border-white/15 font-mono"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>

              <div className="nexo-card-glass rounded-2xl p-4">
                <h2 className="text-sm font-bold mb-2">Admin Web Link</h2>
                <p className="text-xs text-white/75 leading-relaxed">
                  You can open this dashboard anytime from Profile &rarr; Admin Panel, or by visiting this app URL with <code className="text-pink-300">?admin=1</code> or <code className="text-pink-300">#/admin</code>.
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === "rooms" && (
          <div className="max-w-4xl space-y-4">
            <h1 className="text-xl font-extrabold">Hosts &amp; Live Rooms ({hosts.length})</h1>
            <div className="space-y-2.5">
              {hosts.map((h) => (
                <div key={h.id} className="nexo-card-glass rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {h.roomTitle} · <span className="text-pink-200">{h.name}</span>
                    </div>
                    <div className="text-[11px] text-white/70">
                      {h.roomType} · {h.country} · LV {h.level} · {h.viewers} viewers
                    </div>
                  </div>
                  <button
                    onClick={() => onDeleteRoom(h.id)}
                    className="px-3 py-1.5 rounded-full bg-rose-500/25 hover:bg-rose-500/45 border border-rose-300/40 text-xs font-semibold text-rose-100 flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Close
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "gifts" && (
          <div className="max-w-4xl space-y-4">
            <h1 className="text-xl font-extrabold">Manage Gifts ({gifts.length})</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newGiftName.trim()) return;
                const price = Math.max(10, Number(newGiftPrice) || 100);
                onAddGift({
                  name: newGiftName.trim(),
                  price,
                  beansValue: Math.round(price * 0.8),
                  category: "Luxury",
                  emoji: newGiftEmoji || "💎",
                  accentColor: "#FF2E93",
                });
                setNewGiftName("");
              }}
              className="nexo-card-glass rounded-2xl p-4 flex flex-wrap gap-2.5"
            >
              <input
                value={newGiftEmoji}
                onChange={(e) => setNewGiftEmoji(e.target.value)}
                className="w-14 h-10 rounded-xl bg-white/12 border border-white/20 text-center text-lg"
                aria-label="Gift emoji"
              />
              <input
                value={newGiftName}
                onChange={(e) => setNewGiftName(e.target.value)}
                placeholder="New gift name"
                className="flex-1 min-w-[160px] h-10 px-3 rounded-xl bg-white/12 border border-white/20 text-xs text-white"
              />
              <input
                type="number"
                value={newGiftPrice}
                onChange={(e) => setNewGiftPrice(e.target.value)}
                placeholder="Coins"
                className="w-28 h-10 px-3 rounded-xl bg-white/12 border border-white/20 text-xs text-white tabular-nums"
              />
              <button type="submit" className="nexo-pink-btn px-4 h-10 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer">
                <Plus className="w-4 h-4" />
                Add Gift
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {gifts.map((g) => (
                <div key={g.id} className="nexo-card-glass rounded-2xl p-3 text-center">
                  <div className="text-3xl mb-1">{g.emoji}</div>
                  <div className="text-xs font-bold truncate">{g.name}</div>
                  <div className="text-[11px] text-amber-300 tabular-nums">{g.price} coins</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "packages" && (
          <div className="max-w-4xl space-y-4">
            <h1 className="text-xl font-extrabold">Coin Packages ({coinPackages.length})</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onAddCoinPackage({
                  coins: Math.max(100, Number(newPkgCoins) || 1000),
                  bonus: Math.max(0, Number(newPkgBonus) || 0),
                  priceUsd: newPkgPrice.trim() || "$9.99",
                });
              }}
              className="nexo-card-glass rounded-2xl p-4 flex flex-wrap gap-2.5"
            >
              <input
                type="number"
                value={newPkgCoins}
                onChange={(e) => setNewPkgCoins(e.target.value)}
                placeholder="Coins"
                className="w-28 h-10 px-3 rounded-xl bg-white/12 border border-white/20 text-xs tabular-nums"
              />
              <input
                type="number"
                value={newPkgBonus}
                onChange={(e) => setNewPkgBonus(e.target.value)}
                placeholder="Bonus"
                className="w-24 h-10 px-3 rounded-xl bg-white/12 border border-white/20 text-xs tabular-nums"
              />
              <input
                value={newPkgPrice}
                onChange={(e) => setNewPkgPrice(e.target.value)}
                placeholder="$ Price"
                className="w-28 h-10 px-3 rounded-xl bg-white/12 border border-white/20 text-xs"
              />
              <button type="submit" className="nexo-pink-btn px-4 h-10 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer">
                <Plus className="w-4 h-4" />
                Add Package
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {coinPackages.map((p) => (
                <div key={p.id} className="nexo-card-glass rounded-2xl p-4">
                  <div className="text-lg font-extrabold text-amber-300 tabular-nums">
                    {p.coins.toLocaleString()} coins
                  </div>
                  <div className="text-xs text-emerald-300">+{p.bonus} bonus</div>
                  <div className="text-sm font-bold mt-2">{p.priceUsd}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "banners" && (
          <div className="max-w-2xl space-y-4">
            <h1 className="text-xl font-extrabold">Home &amp; Rooms Event Banner</h1>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onUpdateBanner({
                  id: mainBanner.id,
                  title: bannerTitle.trim() || "POPULAR EVENTS",
                  subtitle: bannerSubtitle.trim(),
                  active: true,
                });
              }}
              className="nexo-card-glass rounded-2xl p-5 space-y-3"
            >
              <div>
                <label className="text-xs font-bold block mb-1">Banner Headline</label>
                <input
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/12 border border-white/20 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Subtitle</label>
                <input
                  value={bannerSubtitle}
                  onChange={(e) => setBannerSubtitle(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-white/12 border border-white/20 text-sm text-white"
                />
              </div>
              <button type="submit" className="nexo-pink-btn px-5 h-10 rounded-full text-xs font-bold cursor-pointer">
                Publish Banner Live
              </button>
            </form>
          </div>
        )}

        {tab === "transactions" && (
          <div className="max-w-4xl space-y-4">
            <h1 className="text-xl font-extrabold">Transactions &amp; Withdrawals</h1>
            <div className="space-y-2.5">
              {transactions.map((tx) => (
                <div key={tx.id} className="nexo-card-glass rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold">{tx.title}</div>
                    <div className="text-[11px] text-white/65">
                      {tx.date} · {tx.amountLabel} · Status:{" "}
                      <span className={tx.status === "Pending" ? "text-amber-300" : tx.status === "Rejected" ? "text-rose-300" : "text-emerald-300"}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                  {tx.status === "Pending" && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateTxStatus(tx.id, "Completed")}
                        className="px-3 py-1.5 rounded-full bg-emerald-500/30 border border-emerald-300/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => onUpdateTxStatus(tx.id, "Rejected")}
                        className="px-3 py-1.5 rounded-full bg-rose-500/30 border border-rose-300/40 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "reports" && (
          <div className="max-w-4xl space-y-4">
            <h1 className="text-xl font-extrabold">Safety Reports ({reports.length})</h1>
            <div className="space-y-2.5">
              {reports.map((rep) => (
                <div key={rep.id} className="nexo-card-glass rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold">
                      {rep.targetName} <span className="text-xs font-normal text-white/65">reported by {rep.reporterName}</span>
                    </div>
                    <div className="text-xs text-pink-200/90 mt-0.5">{rep.reason}</div>
                    <div className="text-[10px] text-white/60 mt-1">{rep.date} · {rep.status}</div>
                  </div>
                  {rep.status === "Open" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => onUpdateReportStatus(rep.id, "Resolved")}
                        className="nexo-pink-btn px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => onUpdateReportStatus(rep.id, "Dismissed")}
                        className="px-3 py-1.5 rounded-full bg-white/14 text-xs font-bold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "agencies" && (
          <div className="max-w-4xl space-y-5">
            <div>
              <h2 className="text-lg font-extrabold mb-2.5 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-pink-300" />
                Agencies ({agencies.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {agencies.map((a) => (
                  <div key={a.id} className="nexo-card-glass rounded-2xl p-3.5">
                    <div className="text-sm font-bold">{a.name}</div>
                    <div className="text-xs text-white/70">{a.ownerName} · {a.hostCount} hosts · {a.commissionRate}%</div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="text-lg font-extrabold mb-2.5 flex items-center gap-2">
                <Store className="w-4 h-4 text-emerald-300" />
                Coin Sellers ({coinSellers.length})
              </h2>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {coinSellers.map((s) => (
                  <div key={s.id} className="nexo-card-glass rounded-2xl p-3.5">
                    <div className="text-sm font-bold">{s.name}</div>
                    <div className="text-xs text-white/70">{s.region} · {s.ratePer1000}/1K · {s.stock}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
