import { useEffect, useMemo, useState } from "react";
import {
  COIN_PACKAGES,
  INITIAL_AGENCIES,
  INITIAL_BANNERS,
  INITIAL_COIN_SELLERS,
  INITIAL_GIFTS,
  INITIAL_HOSTS,
  INITIAL_REPORTS,
  INITIAL_THREADS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
} from "./data/seedData";
import {
  createAgencyInFirestore,
  createCoinPackageInFirestore,
  createGiftInFirestore,
  createPartyRoomInFirestore,
  deleteRoomInFirestore,
  saveBannerInFirestore,
  saveTransactionInFirestore,
  saveUserProfileToFirestore,
  subscribeAgencies,
  subscribeBanners,
  subscribeCoinPackages,
  subscribeCoinSellers,
  subscribeGifts,
  subscribeHosts,
  subscribeReports,
  subscribeRooms,
  subscribeTransactions,
  updateReportStatusInFirestore,
  updateUserBalanceInFirestore,
} from "./services/firebaseService";
import type {
  AgencyItem,
  AppScreen,
  BannerItem,
  CoinPackage,
  CoinSellerItem,
  ConversationThread,
  GiftBurst,
  GiftItem,
  HomeTab,
  HostItem,
  ReportItem,
  RoomChatMessage,
  RoomLanguage,
  UserProfile,
  WalletTransaction,
} from "./types/app";
import { BottomNav } from "./components/BottomNav";
import { GiftSheet } from "./components/GiftSheet";
import { ScreensHome } from "./components/ScreensHome";
import { ScreensMatch } from "./components/ScreensMatch";
import { PopularRoomsScreen, VoiceRoomScreen } from "./components/ScreensRooms";
import { ChatScreen, MessagesListScreen } from "./components/ScreensChat";
import { SignupScreen } from "./components/ScreensAuth";
import { LiveBroadcastScreen } from "./components/ScreensLive";
import { ScreensProfile } from "./components/ScreensProfile";
import { SetupGuideModal } from "./components/SetupGuideModal";
import { AdminPanel } from "./components/AdminPanel";
import { Settings, ShieldCheck } from "lucide-react";

const STORAGE_KEYS = {
  user: "nexo_live_user_v1",
  threads: "nexo_live_threads_v1",
  transactions: "nexo_live_tx_v1",
  agencies: "nexo_live_agencies_v1",
  banners: "nexo_live_banners_v1",
  reports: "nexo_live_reports_v1",
  gifts: "nexo_live_gifts_v1",
  packages: "nexo_live_packages_v1",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const INITIAL_ROOM_MESSAGES: RoomChatMessage[] = [
  { id: "rm_1", sender: "Munna khan", text: "to the room", isSystem: true },
  { id: "rm_2", sender: "Karina", text: "to the room", isSystem: true },
  { id: "rm_3", sender: "MR BABY", text: "to the room", isSystem: true },
];

const QUICK_NAV_ITEMS: Array<{ screen: AppScreen; label: string }> = [
  { screen: "home", label: "Home" },
  { screen: "explore", label: "Countries & Trending" },
  { screen: "realmatch", label: "Realmatch Card" },
  { screen: "rooms", label: "Party & Events" },
  { screen: "voice-room", label: "Voice Room" },
  { screen: "messages", label: "Messages" },
  { screen: "chat", label: "Chat Screen" },
  { screen: "signup", label: "Signup & Age" },
  { screen: "go-live", label: "Go Live Studio" },
  { screen: "profile", label: "Profile" },
  { screen: "wallet", label: "Wallet" },
  { screen: "coins-store", label: "Coins Store" },
  { screen: "vip", label: "VIP" },
  { screen: "gifts", label: "Gifts" },
  { screen: "agency", label: "Agency" },
  { screen: "coin-seller", label: "Coin Seller" },
  { screen: "top-gifter", label: "Top Gifter" },
  { screen: "withdraw", label: "Withdraw" },
];

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== "undefined") {
      if (window.location.search.includes("admin=1") || window.location.hash.includes("admin")) {
        return "admin";
      }
    }
    return "home";
  });
  const [homeTab, setHomeTab] = useState<HomeTab>("Nearby");
  const [user, setUser] = useState<UserProfile>(() =>
    readStorage(STORAGE_KEYS.user, INITIAL_USER)
  );
  const [hosts, setHosts] = useState<HostItem[]>(INITIAL_HOSTS);
  const [agencies, setAgencies] = useState<AgencyItem[]>(() =>
    readStorage(STORAGE_KEYS.agencies, INITIAL_AGENCIES)
  );
  const [coinSellers, setCoinSellers] = useState<CoinSellerItem[]>(INITIAL_COIN_SELLERS);
  const [gifts, setGifts] = useState<GiftItem[]>(() =>
    readStorage(STORAGE_KEYS.gifts, INITIAL_GIFTS)
  );
  const [coinPackages, setCoinPackages] = useState<CoinPackage[]>(() =>
    readStorage(STORAGE_KEYS.packages, COIN_PACKAGES)
  );
  const [banners, setBanners] = useState<BannerItem[]>(() =>
    readStorage(STORAGE_KEYS.banners, INITIAL_BANNERS)
  );
  const [reports, setReports] = useState<ReportItem[]>(() =>
    readStorage(STORAGE_KEYS.reports, INITIAL_REPORTS)
  );
  const [threads, setThreads] = useState<ConversationThread[]>(() =>
    readStorage(STORAGE_KEYS.threads, INITIAL_THREADS)
  );
  const [transactions, setTransactions] = useState<WalletTransaction[]>(() =>
    readStorage(STORAGE_KEYS.transactions, INITIAL_TRANSACTIONS)
  );

  const [activeHost, setActiveHost] = useState<HostItem>(INITIAL_HOSTS[0]);
  const [activeRoomLang, setActiveRoomLang] = useState<RoomLanguage>("Urdu");
  const [activeThreadId, setActiveThreadId] = useState<string>(INITIAL_THREADS[1].id);
  const [roomMessages, setRoomMessages] = useState<RoomChatMessage[]>(INITIAL_ROOM_MESSAGES);
  const [giftTarget, setGiftTarget] = useState<HostItem | null>(null);
  const [giftBurst, setGiftBurst] = useState<GiftBurst | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [setupOpen, setSetupOpen] = useState(false);

  // Persist local preview state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
      localStorage.setItem(STORAGE_KEYS.agencies, JSON.stringify(agencies));
      localStorage.setItem(STORAGE_KEYS.banners, JSON.stringify(banners));
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
      localStorage.setItem(STORAGE_KEYS.gifts, JSON.stringify(gifts));
      localStorage.setItem(STORAGE_KEYS.packages, JSON.stringify(coinPackages));
    } catch {
      // ignore storage quota errors
    }
  }, [user, threads, transactions, agencies, banners, reports, gifts, coinPackages]);

  // Real-time Firestore onSnapshot listeners for all collections
  useEffect(() => {
    const unsubs = [
      subscribeHosts((items) => setHosts(items)),
      subscribeRooms((items) => {
        setHosts((prev) => {
          const map = new Map(prev.map((p) => [p.id, p]));
          items.forEach((it) => map.set(it.id, it));
          return Array.from(map.values());
        });
      }),
      subscribeAgencies((items) => setAgencies(items)),
      subscribeCoinSellers((items) => setCoinSellers(items)),
      subscribeGifts((items) => setGifts(items)),
      subscribeCoinPackages((items) => setCoinPackages(items)),
      subscribeTransactions((items) => setTransactions(items)),
      subscribeBanners((items) => setBanners(items)),
      subscribeReports((items) => setReports(items)),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const unreadCount = useMemo(
    () => threads.reduce((sum, t) => sum + t.unreadCount, 0),
    [threads]
  );

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0],
    [threads, activeThreadId]
  );

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      const next = { ...prev, ...updates };
      void saveUserProfileToFirestore(next).catch(() => {});
      return next;
    });
  };

  const addTransaction = (tx: Omit<WalletTransaction, "id" | "date">) => {
    const created: WalletTransaction = {
      ...tx,
      id: `tx_${Date.now()}`,
      date: "Just now",
      userId: user.uid,
    };
    setTransactions((prev) => [created, ...prev]);
    void saveTransactionInFirestore(created).catch(() => {});
  };

  const handleCreatePartyRoom = (
    title: string,
    language: RoomLanguage,
    type: "Audio Room" | "Video Room"
  ) => {
    const newRoom: HostItem = {
      id: `room_${Date.now()}`,
      name: user.name,
      age: user.age,
      country: user.country,
      countryCode: user.countryCode,
      level: user.level,
      viewers: 1,
      roomType: type,
      roomTitle: title,
      subtitle: `${language} party room live now!`,
      category: "Nearby",
      channelName: `nexo_party_${Date.now()}`,
      isOnline: true,
      isTrending: true,
      likes: 0,
      tags: [language, "Party"],
      totalGiftsReceived: 0,
      portrait: user.portrait,
      avatarUrl: user.avatarUrl,
    };
    setHosts((prev) => [newRoom, ...prev]);
    setActiveHost(newRoom);
    setActiveRoomLang(language);
    setRoomMessages([
      { id: `rm_new_${Date.now()}`, sender: user.name.split(" ")[0], text: `started ${title} (${language})`, isSystem: true },
    ]);
    void createPartyRoomInFirestore(newRoom).catch(() => {});
    setScreen(type === "Audio Room" ? "voice-room" : "go-live");
    showToast(`Party room "${title}" created!`);
  };

  const handleOpenChatWithHost = (host: HostItem) => {
    const existing = threads.find(
      (t) => t.participantName.toLowerCase() === host.name.toLowerCase()
    );
    if (existing) {
      setActiveThreadId(existing.id);
      setThreads((prev) =>
        prev.map((t) => (t.id === existing.id ? { ...t, unreadCount: 0 } : t))
      );
      setScreen("chat");
      return;
    }
    const newThread: ConversationThread = {
      id: `thread_${host.id}`,
      participantName: host.name,
      isOnline: host.isOnline,
      lastMessage: "Say hi!",
      timeLabel: "Now",
      unreadCount: 0,
      countryCode: host.countryCode,
      portrait: host.portrait,
      messages: [
        {
          id: `m_hi_${Date.now()}`,
          from: "them",
          text: `Hey! Thanks for visiting my ${host.roomType.toLowerCase()}.`,
          time: "Now",
        },
      ],
    };
    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setScreen("chat");
  };

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
    setScreen("chat");
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              lastMessage: text,
              timeLabel: "Now",
              messages: [...t.messages, { id: `m_${Date.now()}`, from: "me", text, time }],
            }
          : t
      )
    );
  };

  const handleSendRoomMessage = (text: string) => {
    setRoomMessages((prev) => [
      ...prev.slice(-24),
      { id: `rm_${Date.now()}`, sender: user.name.split(" ")[0], text },
    ]);
  };

  const handleSendGift = (gift: GiftItem) => {
    if (!giftTarget) return;
    if (user.coins < gift.price) {
      showToast("Not enough coins. Opening Coins Store.");
      setGiftTarget(null);
      setScreen("coins-store");
      return;
    }

    const nextCoins = user.coins - gift.price;
    updateUser({ coins: nextCoins });
    void updateUserBalanceInFirestore(user.uid, nextCoins, user.beans).catch(() => {});

    addTransaction({
      type: "gift_sent",
      title: `${gift.name} to ${giftTarget.name}`,
      amountLabel: `-${gift.price.toLocaleString()} coins`,
      status: "Completed",
    });

    if (screen === "voice-room" || screen === "go-live") {
      setRoomMessages((prev) => [
        ...prev.slice(-24),
        {
          id: `rg_${Date.now()}`,
          sender: user.name.split(" ")[0],
          text: `sent ${gift.emoji} ${gift.name} to ${giftTarget.name}!`,
          isGift: true,
        },
      ]);
    }

    if (screen === "chat") {
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThreadId
            ? {
                ...t,
                lastMessage: `Sent ${gift.emoji} ${gift.name}`,
                timeLabel: "Now",
                messages: [
                  ...t.messages,
                  {
                    id: `mg_${Date.now()}`,
                    from: "me",
                    text: "",
                    time,
                    isGift: true,
                    giftEmoji: gift.emoji,
                    giftName: gift.name,
                  },
                ],
              }
            : t
        )
      );
    }

    const burstId = Date.now();
    setGiftBurst({
      id: burstId,
      senderName: user.name.split(" ")[0],
      recipientName: giftTarget.name,
      gift,
    });
    window.setTimeout(() => {
      setGiftBurst((prev) => (prev?.id === burstId ? null : prev));
    }, 2600);

    setGiftTarget(null);
    showToast(`Sent ${gift.emoji} ${gift.name} to ${giftTarget.name}`);
  };

  const handleBuyCoins = (coins: number, bonus: number, priceUsd: string) => {
    const total = coins + bonus;
    const nextCoins = user.coins + total;
    updateUser({ coins: nextCoins });
    void updateUserBalanceInFirestore(user.uid, nextCoins, user.beans).catch(() => {});
    addTransaction({
      type: "recharge",
      title: `Coins Store (${priceUsd})`,
      amountLabel: `+${total.toLocaleString()} coins`,
      status: "Completed",
    });
    showToast(`Added ${total.toLocaleString()} coins!`);
  };

  const handleActivateVip = (level: number, cost: number) => {
    if (user.coins < cost) {
      showToast("Insufficient coins for this VIP tier");
      return;
    }
    const nextCoins = user.coins - cost;
    updateUser({ vipTier: level, coins: nextCoins });
    addTransaction({
      type: "gift_sent",
      title: `VIP Tier ${level} Activation`,
      amountLabel: `-${cost.toLocaleString()} coins`,
      status: "Completed",
    });
    showToast(`VIP Tier ${level} activated!`);
  };

  const handleWithdraw = (beans: number, method: string, account: string) => {
    const usd = (beans / 200).toFixed(2);
    const nextBeans = user.beans - beans;
    updateUser({ beans: nextBeans });
    void updateUserBalanceInFirestore(user.uid, user.coins, nextBeans).catch(() => {});
    addTransaction({
      type: "withdraw",
      title: `${method} (${account})`,
      amountLabel: `$${usd}`,
      status: "Pending",
    });
    showToast(`Withdrawal request of $${usd} submitted`);
    setScreen("wallet");
  };

  const handleJoinAgency = (ag: AgencyItem) => {
    updateUser({ agencyId: ag.id });
    showToast(`Joined ${ag.name}`);
  };

  const handleCreateAgency = (name: string, country: string) => {
    const created: AgencyItem = {
      id: `ag_${Date.now()}`,
      name,
      ownerName: user.name,
      countryCode: user.countryCode,
      country,
      hostCount: 1,
      monthlyDiamonds: 0,
      commissionRate: 18,
      verified: false,
      joinCode: `NX${Math.floor(1000 + Math.random() * 8999)}`,
      portrait: user.portrait,
    };
    setAgencies((prev) => [created, ...prev]);
    updateUser({ agencyId: created.id });
    void createAgencyInFirestore({
      name: created.name,
      ownerName: created.ownerName,
      countryCode: created.countryCode,
      country: created.country,
      hostCount: created.hostCount,
      monthlyDiamonds: created.monthlyDiamonds,
      commissionRate: created.commissionRate,
      verified: created.verified,
      joinCode: created.joinCode,
      portrait: created.portrait,
    }).catch(() => {});
    showToast(`Created ${name}`);
  };

  // Full-screen Web Admin Panel route
  if (screen === "admin") {
    return (
      <>
        <AdminPanel
          user={user}
          hosts={hosts}
          agencies={agencies}
          coinSellers={coinSellers}
          gifts={gifts}
          coinPackages={coinPackages}
          transactions={transactions}
          banners={banners}
          reports={reports}
          onClose={() => setScreen("profile")}
          onAddGift={(gift) => {
            const local: GiftItem = { id: `gift_${Date.now()}`, ...gift };
            setGifts((prev) => [local, ...prev]);
            void createGiftInFirestore(gift).catch(() => {});
            showToast(`Added gift ${gift.name}`);
          }}
          onAddCoinPackage={(pkg) => {
            const local: CoinPackage = { id: `pkg_${Date.now()}`, ...pkg };
            setCoinPackages((prev) => [...prev, local]);
            void createCoinPackageInFirestore(pkg).catch(() => {});
            showToast(`Added ${pkg.coins.toLocaleString()} coin package`);
          }}
          onUpdateBanner={(banner) => {
            setBanners([banner]);
            void saveBannerInFirestore(banner).catch(() => {});
            showToast("Banner updated live!");
          }}
          onUpdateTxStatus={(txId, status) => {
            setTransactions((prev) =>
              prev.map((tx) => {
                if (tx.id !== txId) return tx;
                const updated = { ...tx, status };
                void saveTransactionInFirestore(updated).catch(() => {});
                return updated;
              })
            );
            showToast(`Transaction marked ${status}`);
          }}
          onUpdateReportStatus={(reportId, status) => {
            setReports((prev) =>
              prev.map((r) => (r.id === reportId ? { ...r, status } : r))
            );
            void updateReportStatusInFirestore(reportId, status).catch(() => {});
            showToast(`Report ${status}`);
          }}
          onDeleteRoom={(hostId) => {
            setHosts((prev) => prev.filter((h) => h.id !== hostId));
            void deleteRoomInFirestore(hostId).catch(() => {});
            showToast("Room closed");
          }}
          onAddBonusCoins={(amount) => {
            updateUser({ coins: user.coins + amount });
          }}
          onToast={showToast}
        />
        {toast && (
          <div className="fixed top-5 right-5 z-[60] px-4 py-2 rounded-full bg-black/80 border border-pink-400/50 text-xs font-semibold text-white shadow-xl">
            {toast}
          </div>
        )}
      </>
    );
  }

  const showBottomNav =
    screen !== "voice-room" &&
    screen !== "chat" &&
    screen !== "signup" &&
    screen !== "go-live" &&
    screen !== "video-call";

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[radial-gradient(circle_at_15%_10%,#7B1FA2_0%,#2E0A5E_45%,#120326_100%)] md:p-5 overflow-hidden">
      {/* Optional Desktop Side Screen Navigator (never affects mobile UI) */}
      <aside className="hidden xl:flex flex-col w-[220px] mr-8 h-[min(860px,92dvh)] rounded-[28px] bg-white/6 backdrop-blur-md border border-white/12 p-4 shrink-0">
        <div className="mb-3">
          <div className="text-lg font-extrabold text-white tracking-tight">NEXO Live</div>
          <div className="text-[11px] text-pink-200/75">All Screens &amp; Flows</div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar space-y-1">
          {QUICK_NAV_ITEMS.map((item) => {
            const active = screen === item.screen;
            return (
              <button
                key={item.screen}
                onClick={() => setScreen(item.screen)}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "nexo-pink-btn text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 space-y-2">
          <button
            onClick={() => setScreen("admin")}
            className="w-full h-9 rounded-xl nexo-pink-btn text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Open Admin Panel
          </button>
          <button
            onClick={() => setSetupOpen(true)}
            className="w-full h-9 rounded-xl bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-pink-300" />
            Setup Guide
          </button>
        </div>
      </aside>

      {/* Main Mobile App Frame (100% pure NEXO Live design) */}
      <main className="relative w-full h-[100dvh] md:w-[404px] md:h-[min(856px,94dvh)] md:rounded-[38px] md:border md:border-white/22 md:shadow-[0_32px_95px_rgba(255,46,147,0.28)] overflow-hidden bg-[#3B127E] shrink-0">
        {screen === "home" || screen === "explore" ? (
          <ScreensHome
            mode={screen}
            activeTab={homeTab}
            hosts={hosts}
            banner={banners[0]}
            onTabChange={setHomeTab}
            onSelectHost={(host) => {
              setActiveHost(host);
              setScreen(host.roomType === "Audio Room" ? "voice-room" : "video-call");
            }}
            onNavigate={setScreen}
            onCreatePartyRoom={handleCreatePartyRoom}
            onOpenNotifications={() => showToast("You have 2 new live invites")}
          />
        ) : null}

        {screen === "realmatch" && (
          <ScreensMatch
            hosts={hosts}
            currentUser={user}
            onNavigate={setScreen}
            onOpenChat={handleOpenChatWithHost}
            onStartVideoCall={(host) => {
              setActiveHost(host);
              setScreen("video-call");
            }}
            onOpenGift={(host) => setGiftTarget(host)}
            onToast={showToast}
          />
        )}

        {screen === "rooms" && (
          <PopularRoomsScreen
            hosts={hosts}
            banner={banners[0]}
            onNavigate={setScreen}
            onJoinVoiceRoom={(host) => {
              setActiveHost(host);
              setScreen("voice-room");
            }}
            onJoinVideoHost={(host) => {
              setActiveHost(host);
              setScreen("video-call");
            }}
            onOpenNotifications={() => showToast("Popular Events are live now!")}
          />
        )}

        {screen === "voice-room" && (
          <VoiceRoomScreen
            host={activeHost}
            currentUser={user}
            roomMessages={roomMessages}
            initialLanguage={activeRoomLang}
            onSendRoomMessage={handleSendRoomMessage}
            onClose={() => setScreen("rooms")}
            onOpenGift={(host) => setGiftTarget(host)}
            onToast={showToast}
          />
        )}

        {screen === "messages" && (
          <MessagesListScreen
            threads={threads}
            onNavigate={setScreen}
            onSelectThread={handleSelectThread}
          />
        )}

        {screen === "chat" && (
          <ChatScreen
            thread={activeThread}
            onBack={() => setScreen("messages")}
            onSendMessage={handleSendMessage}
            onStartVideoCall={() => {
              const matched =
                hosts.find((h) => h.name === activeThread.participantName) || hosts[0];
              setActiveHost(matched);
              setScreen("video-call");
            }}
            onOpenGift={() => {
              const matched =
                hosts.find((h) => h.name === activeThread.participantName) || hosts[0];
              setGiftTarget(matched);
            }}
          />
        )}

        {screen === "signup" && (
          <SignupScreen
            user={user}
            onComplete={(updates) => {
              updateUser(updates);
              setScreen("home");
            }}
            onBack={() => setScreen("profile")}
            onToast={showToast}
          />
        )}

        {(screen === "go-live" || screen === "video-call") && (
          <LiveBroadcastScreen
            mode={screen}
            host={activeHost}
            currentUser={user}
            messages={roomMessages}
            onSendMessage={handleSendRoomMessage}
            onOpenGift={(host) => setGiftTarget(host)}
            onClose={() => setScreen(screen === "go-live" ? "home" : "realmatch")}
            onToast={showToast}
          />
        )}

        {(screen === "profile" ||
          screen === "wallet" ||
          screen === "coins-store" ||
          screen === "vip" ||
          screen === "gifts" ||
          screen === "agency" ||
          screen === "coin-seller" ||
          screen === "top-gifter" ||
          screen === "withdraw") && (
          <ScreensProfile
            screen={screen}
            user={user}
            gifts={gifts}
            coinPackages={coinPackages}
            agencies={agencies}
            coinSellers={coinSellers}
            transactions={transactions}
            onNavigate={setScreen}
            onUpdateUser={updateUser}
            onBuyCoins={handleBuyCoins}
            onActivateVip={handleActivateVip}
            onWithdraw={handleWithdraw}
            onJoinAgency={handleJoinAgency}
            onCreateAgency={handleCreateAgency}
            onOpenSetup={() => setSetupOpen(true)}
            onToast={showToast}
          />
        )}

        {/* Bottom Navigation */}
        {showBottomNav && (
          <BottomNav
            currentScreen={screen}
            onNavigate={setScreen}
            unreadCount={unreadCount}
          />
        )}

        {/* Gift Tray Sheet */}
        <GiftSheet
          open={Boolean(giftTarget)}
          recipientName={giftTarget?.name || activeHost.name}
          userCoins={user.coins}
          gifts={gifts}
          onClose={() => setGiftTarget(null)}
          onSendGift={handleSendGift}
          onOpenStore={() => setScreen("coins-store")}
        />

        {/* Animated Floating Gift Burst */}
        {giftBurst && (
          <div
            key={giftBurst.id}
            className="animate-nexo-gift pointer-events-none absolute inset-x-0 top-1/3 z-50 flex flex-col items-center justify-center"
          >
            <div className="px-5 py-3 rounded-3xl bg-gradient-to-r from-[#FF2E93]/90 to-[#7B2CBF]/90 border border-white/35 shadow-2xl flex items-center gap-3">
              <span className="text-4xl">{giftBurst.gift.emoji}</span>
              <div>
                <div className="text-xs font-extrabold text-white">
                  {giftBurst.senderName} sent {giftBurst.gift.name}
                </div>
                <div className="text-[10px] text-pink-100">to {giftBurst.recipientName}</div>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white whitespace-nowrap shadow-xl pointer-events-none">
            {toast}
          </div>
        )}
      </main>

      <SetupGuideModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        onToast={showToast}
      />
    </div>
  );
}
