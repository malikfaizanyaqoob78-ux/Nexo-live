import { useEffect, useMemo, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapApp } from "@capacitor/app";
import {
  COIN_PACKAGES,
  INITIAL_AGENCIES,
  INITIAL_BANNERS,
  INITIAL_COIN_SELLERS,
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
  updateGiftInFirestore,
  deleteGiftInFirestore,
  createPartyRoomInFirestore,
  deleteCurrentUserAccount,
  deleteRoomInFirestore,
  saveBannerInFirestore,
  saveTransactionInFirestore,
  saveUserProfileToFirestore,
  seedAllFirestoreCollections,
  signOutUser,
  subscribeAgencies,
  subscribeAuthState,
  subscribeBanners,
  subscribeCoinPackages,
  subscribeCoinSellers,
  subscribeGifts,
  subscribeHosts,
  subscribeReports,
  subscribeRooms,
  subscribeTransactions,
  syncAuthenticatedUserDoc,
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
  RoomSeatCount,
  StoreItem,
  UserProfile,
  WalletTransaction,
} from "./types/app";
import { BottomNav } from "./components/BottomNav";
import { BroadcastSheet } from "./components/BroadcastSheet";
import { GiftSheet } from "./components/GiftSheet";
import { FullScreenGiftOverlay } from "./components/LiveEffects";
import { ScreensHome } from "./components/ScreensHome";
import { ScreensMatch } from "./components/ScreensMatch";
import { PopularRoomsScreen, VoiceRoomScreen } from "./components/ScreensRooms";
import { ChatScreen, MessagesListScreen } from "./components/ScreensChat";
import { GoogleLoginScreen, SignupScreen } from "./components/ScreensAuth";
import { LiveBroadcastScreen } from "./components/ScreensLive";
import { ScreensProfile } from "./components/ScreensProfile";
import { BackpackScreen, StoreScreen } from "./components/ScreensStore";
import { SettingsScreen, type AppSettingsState } from "./components/SettingsScreen";
import { AdminPanel } from "./components/AdminPanel";

const STORAGE_KEYS = {
  user: "nexo_live_user_v2",
  threads: "nexo_live_threads_v2",
  transactions: "nexo_live_tx_v2",
  agencies: "nexo_live_agencies_v2",
  banners: "nexo_live_banners_v2",
  reports: "nexo_live_reports_v2",
  gifts: "nexo_live_gifts_v2",
  packages: "nexo_live_packages_v2",
  settings: "nexo_live_settings_v2",
};

const LEGACY_KEYS = [
  "nexo_live_user_v1",
  "nexo_live_threads_v1",
  "nexo_live_tx_v1",
  "nexo_live_agencies_v1",
  "nexo_live_banners_v1",
  "nexo_live_reports_v1",
  "nexo_live_gifts_v1",
  "nexo_live_gifts_v2",
  "nexo_live_packages_v1",
];

const DEFAULT_SETTINGS: AppSettingsState = {
  language: "English",
  notifications: true,
  privacy: {
    showOnline: true,
    allowVideoCalls: true,
    showInNearby: true,
  },
  blockedUsers: [],
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const INITIAL_ROOM_MESSAGES: RoomChatMessage[] = [];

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
  { screen: "store", label: "Store" },
  { screen: "backpack", label: "Backpack" },
  { screen: "top-gifter", label: "Top Gifter" },
  { screen: "withdraw", label: "Withdraw" },
  { screen: "settings", label: "Settings" },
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
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [giftsError, setGiftsError] = useState<string | null>(null);
  const [giftsErrorDismissed, setGiftsErrorDismissed] = useState(false);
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

  const [activeHost, setActiveHost] = useState<HostItem | null>(null);
  const [activeRoomLang, setActiveRoomLang] = useState<RoomLanguage>("English");
  const [activeSeatCount, setActiveSeatCount] = useState<RoomSeatCount>(8);
  const [pkScores, setPkScores] = useState<{ pink: number; blue: number }>({ pink: 0, blue: 0 });
  const [giftPkSide, setGiftPkSide] = useState<"pink" | "blue" | undefined>(undefined);
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [roomMessages, setRoomMessages] = useState<RoomChatMessage[]>(INITIAL_ROOM_MESSAGES);
  const [giftTarget, setGiftTarget] = useState<HostItem | null>(null);
  const [broadcastSheetOpen, setBroadcastSheetOpen] = useState(false);
  const [giftBurst, setGiftBurst] = useState<GiftBurst | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettingsState>(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );
  const [authReady, setAuthReady] = useState(false);
  const [authUid, setAuthUid] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const navStateRef = useRef({
    screen: "home" as AppScreen,
    giftOpen: false,
    sheetOpen: false,
  });

  useEffect(() => {
    navStateRef.current = {
      screen,
      giftOpen: Boolean(giftTarget),
      sheetOpen: broadcastSheetOpen,
    };
  }, [screen, giftTarget, broadcastSheetOpen]);

  // Real online/offline detection (browser + native Android ConnectivityManager)
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const handleNativeNet = (e: Event) => {
      const detail = (e as CustomEvent<{ online?: boolean }>).detail;
      if (typeof detail?.online === "boolean") setIsOnline(detail.online);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("nexo:network", handleNativeNet);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("nexo:network", handleNativeNet);
    };
  }, []);

  // Native Android back button navigation (closes overlays & sub-screens before exiting)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removeListener: (() => void) | undefined;
    void CapApp.addListener("backButton", () => {
      const st = navStateRef.current;
      if (st.giftOpen) {
        setGiftTarget(null);
        setGiftPkSide(undefined);
        return;
      }
      if (st.sheetOpen) {
        setBroadcastSheetOpen(false);
        return;
      }
      if (st.screen === "chat") {
        setScreen("messages");
        return;
      }
      if (st.screen === "admin") {
        setScreen("profile");
        return;
      }
      if (st.screen !== "home") {
        setScreen("home");
        return;
      }
      void CapApp.exitApp();
    }).then((handle) => {
      removeListener = () => {
        void handle.remove();
      };
    });
    return () => removeListener?.();
  }, []);

  // Purge any old v1 fake demo caches
  useEffect(() => {
    try {
      LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const unsub = subscribeAuthState((fbUser) => {
      setAuthUid(fbUser?.uid || null);
      if (fbUser) {
        setUser((prev) => ({
          ...prev,
          uid: fbUser.uid,
          userId: fbUser.uid,
          email: fbUser.email || prev.email,
          name: fbUser.displayName || prev.name,
          photo: prev.photo || prev.avatarUrl || fbUser.photoURL || undefined,
          avatarUrl: prev.avatarUrl || prev.photo || fbUser.photoURL || undefined,
        }));
        void syncAuthenticatedUserDoc(fbUser).then((synced) => {
          setUser((prev) => {
            const keepCustom = prev.photo?.startsWith("data:") || prev.avatarUrl?.startsWith("data:");
            const chosenDp = keepCustom
              ? prev.photo || prev.avatarUrl
              : synced.photo || synced.avatarUrl || prev.photo || prev.avatarUrl;
            return {
              ...prev,
              ...synced,
              photo: chosenDp,
              avatarUrl: chosenDp,
            };
          });
        });
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const handleLogout = async () => {
    try {
      await signOutUser();
      setAuthUid(null);
      setUser(INITIAL_USER);
      setGifts([]);
      setGiftsError(null);
      setGiftsErrorDismissed(false);
      localStorage.removeItem(STORAGE_KEYS.user);
      setScreen("home");
      showToast("Logged out successfully");
    } catch {
      showToast("Could not log out. Try again.");
    }
  };

  const handleDeleteAccount = async () => {
    await deleteCurrentUserAccount();
    setAuthUid(null);
    setUser(INITIAL_USER);
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {
        // ignore
      }
    });
    setScreen("home");
    showToast("Account deleted");
  };

  const handleClearCache = () => {
    try {
      [
        STORAGE_KEYS.threads,
        STORAGE_KEYS.transactions,
        STORAGE_KEYS.agencies,
        STORAGE_KEYS.banners,
        STORAGE_KEYS.reports,
        STORAGE_KEYS.gifts,
        STORAGE_KEYS.packages,
        ...LEGACY_KEYS,
      ].forEach((k) => localStorage.removeItem(k));
    } catch {
      // ignore
    }
    showToast("Cache cleared");
  };

  // Persist local state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
      localStorage.setItem(STORAGE_KEYS.threads, JSON.stringify(threads));
      localStorage.setItem(STORAGE_KEYS.transactions, JSON.stringify(transactions));
      localStorage.setItem(STORAGE_KEYS.agencies, JSON.stringify(agencies));
      localStorage.setItem(STORAGE_KEYS.banners, JSON.stringify(banners));
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
      localStorage.setItem(STORAGE_KEYS.packages, JSON.stringify(coinPackages));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // ignore storage quota errors
    }
  }, [user, threads, transactions, agencies, banners, reports, coinPackages, settings]);

  // Public catalog Firestore listeners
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
      subscribeCoinPackages((items) => setCoinPackages(items)),
      subscribeBanners((items) => setBanners(items)),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  // Auth-gated Firestore listeners (including real-time gifts with where("active", "==", true))
  useEffect(() => {
    if (!authReady || !authUid) return;
    const unsubs = [
      subscribeGifts(
        (items) => {
          setGifts(items);
          setGiftsError(null);
          setGiftsErrorDismissed(false);
        },
        (errMsg) => {
          setGiftsError(errMsg);
          setGiftsErrorDismissed(false);
        }
      ),
      subscribeTransactions((items) => setTransactions(items)),
      subscribeReports((items) => setReports(items)),
    ];
    return () => unsubs.forEach((u) => u());
  }, [authReady, authUid]);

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

  const selfHostFallback: HostItem = useMemo(
    () => ({
      id: `self_${user.uid || "host"}`,
      name: user.name || "Live Host",
      age: user.age || 24,
      country: user.country || "Global",
      countryCode: user.countryCode || "US",
      level: user.level || 1,
      viewers: 1,
      roomType: "Video Room",
      roomTitle: `${user.name || "My"} Live`,
      subtitle: "Live now on NEXO Live",
      category: "Nearby",
      channelName: `live_${user.nexoId || user.uid || "main"}`,
      isOnline: true,
      likes: 0,
      tags: [settings.language],
      portrait: user.portrait,
      avatarUrl: user.photo || user.avatarUrl,
      totalGiftsReceived: 0,
    }),
    [user, settings.language]
  );

  const currentHost = activeHost || hosts[0] || selfHostFallback;

  const updateUser = (updates: Partial<UserProfile>) => {
    const newDp = updates.photo || updates.avatarUrl;
    setUser((prev) => {
      const next = { ...prev, ...updates };
      void saveUserProfileToFirestore(next).catch(() => {});
      return next;
    });
    if (newDp) {
      setActiveHost((prev) =>
        prev && (prev.ownerUid === user.uid || prev.id.startsWith("live_") || prev.id.startsWith("self_"))
          ? { ...prev, avatarUrl: newDp }
          : prev
      );
      setHosts((prev) =>
        prev.map((h) =>
          h.ownerUid === user.uid || h.id === `live_${user.uid}` ? { ...h, avatarUrl: newDp } : h
        )
      );
    }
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

  const handleCreateGuestRoom = (title: string) => {
    const ts = Date.now();
    const newRoom: HostItem = {
      id: `guest_${ts}`,
      name: user.name || "Host",
      age: user.age,
      country: user.country,
      countryCode: user.countryCode,
      level: user.level,
      viewers: 1,
      roomType: "Video Room",
      roomTitle: title,
      subtitle: "Multi-guest room (1 Host + 8 Guests)",
      category: "Nearby",
      channelName: `nexo_guest_${ts}`,
      isOnline: true,
      isTrending: true,
      likes: 0,
      tags: ["Guest", "Multi-Guest"],
      totalGiftsReceived: 0,
      portrait: user.portrait,
      avatarUrl: user.photo || user.avatarUrl,
      ownerUid: user.uid,
    };
    setHosts((prev) => [newRoom, ...prev]);
    setActiveHost(newRoom);
    setRoomMessages([
      {
        id: `rm_g_${ts}`,
        sender: (user.name || "Host").split(" ")[0],
        text: `opened guest room "${title}"`,
        isSystem: true,
      },
    ]);
    void createPartyRoomInFirestore(newRoom).catch(() => {});
    setScreen("guest-live");
    showToast(`Guest room "${title}" started!`);
  };

  const handleStartGoLive = (title: string) => {
    const ts = Date.now();
    const newRoom: HostItem = {
      id: `live_${user.uid || ts}`,
      name: user.name || "Host",
      age: user.age,
      country: user.country,
      countryCode: user.countryCode,
      level: user.level,
      viewers: 1,
      roomType: "Video Room",
      roomTitle: title,
      subtitle: "Live broadcast with PK Battle",
      category: "Nearby",
      channelName: `nexo_live_${ts}`,
      isOnline: true,
      isTrending: true,
      likes: 0,
      tags: ["Live", "PK"],
      totalGiftsReceived: 0,
      portrait: user.portrait,
      avatarUrl: user.photo || user.avatarUrl,
      ownerUid: user.uid,
    };
    setHosts((prev) => [newRoom, ...prev.filter((h) => h.id !== newRoom.id)]);
    setActiveHost(newRoom);
    setRoomMessages([
      {
        id: `rm_l_${ts}`,
        sender: (user.name || "Host").split(" ")[0],
        text: `started live broadcast "${title}"`,
        isSystem: true,
      },
    ]);
    void createPartyRoomInFirestore(newRoom).catch(() => {});
    setScreen("go-live");
    showToast(`Go Live "${title}" started!`);
  };

  const handleCreatePartyRoom = (
    title: string,
    language: RoomLanguage,
    type: "Audio Room" | "Video Room",
    seatCount: RoomSeatCount = 8
  ) => {
    const ts = Date.now();
    const newRoom: HostItem = {
      id: `room_${ts}`,
      name: user.name || "Host",
      age: user.age,
      country: user.country,
      countryCode: user.countryCode,
      level: user.level,
      viewers: 1,
      roomType: type,
      roomTitle: title,
      subtitle: `${language} party room · ${seatCount} seats`,
      category: "Nearby",
      channelName: `nexo_party_${ts}`,
      isOnline: true,
      isTrending: true,
      likes: 0,
      tags: [language, "Party", `${seatCount} seats`],
      totalGiftsReceived: 0,
      seatCount,
      portrait: user.portrait,
      avatarUrl: user.photo || user.avatarUrl,
      ownerUid: user.uid,
    };
    setHosts((prev) => [newRoom, ...prev]);
    setActiveHost(newRoom);
    setActiveRoomLang(language);
    setActiveSeatCount(seatCount);
    setRoomMessages([
      {
        id: `rm_new_${ts}`,
        sender: (user.name || "Host").split(" ")[0],
        text: `started ${title} (${language}, ${seatCount} seats)`,
        isSystem: true,
      },
    ]);
    void createPartyRoomInFirestore(newRoom).catch(() => {});
    setScreen("voice-room");
    showToast(`Party room "${title}" created (${seatCount} seats)!`);
  };

  const handleCloseActiveRoom = (roomId?: string) => {
    const targetId = roomId || activeHost?.id;
    if (targetId) {
      setHosts((prev) => prev.filter((h) => h.id !== targetId));
      void deleteRoomInFirestore(targetId).catch(() => {});
    }
    setActiveHost(null);
    setScreen("home");
    showToast("Room ended");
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
      {
        id: `rm_${Date.now()}`,
        sender: (user.name || "Guest").split(" ")[0],
        text,
        bubbleId: user.equippedBubbleId,
      },
    ]);
  };

  const handleSendGift = (gift: GiftItem) => {
    if (!giftTarget) return;
    const cost = gift.coinPrice ?? gift.price;
    if (user.coins < cost) {
      showToast("Not enough coins. Opening Coins Store.");
      setGiftTarget(null);
      setScreen("coins-store");
      return;
    }

    const nextCoins = user.coins - cost;
    updateUser({ coins: nextCoins });
    void updateUserBalanceInFirestore(user.uid, nextCoins, user.beans).catch(() => {});

    addTransaction({
      type: "gift_sent",
      title: `${gift.name} to ${giftTarget.name}`,
      amountLabel: `-${cost.toLocaleString()} coins`,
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

    if (giftPkSide) {
      setPkScores((prev) => ({
        ...prev,
        [giftPkSide]: prev[giftPkSide] + cost,
      }));
    }

    const burstId = Date.now();
    setGiftBurst({
      id: burstId,
      senderName: (user.name || "You").split(" ")[0],
      recipientName: giftTarget.name,
      gift,
      pkSide: giftPkSide,
    });
    const maxDurationMs = gift.videoUrl ? 15000 : 2900;
    window.setTimeout(() => {
      setGiftBurst((prev) => (prev?.id === burstId ? null : prev));
    }, maxDurationMs);

    const sideLabel = giftPkSide ? ` (${giftPkSide === "pink" ? "Pink" : "Blue"} +${cost})` : "";
    setGiftTarget(null);
    setGiftPkSide(undefined);
    showToast(`Sent ${gift.emoji} ${gift.name} to ${giftTarget.name}${sideLabel}`);
  };

  const handleBuyStoreItem = (item: StoreItem) => {
    const owned = new Set(user.ownedItemIds || []);
    if (owned.has(item.id)) {
      handleEquipStoreItem(item);
      return;
    }
    if (user.coins < item.price) {
      showToast("Not enough coins. Opening Coins Store.");
      setScreen("coins-store");
      return;
    }
    const nextCoins = user.coins - item.price;
    const nextOwned = [...Array.from(owned), item.id];
    const equipUpdates: Partial<UserProfile> =
      item.category === "frame"
        ? { equippedFrameId: item.id }
        : item.category === "bubble"
        ? { equippedBubbleId: item.id }
        : { equippedEntryId: item.id };

    updateUser({
      coins: nextCoins,
      ownedItemIds: nextOwned,
      ...equipUpdates,
    });
    void updateUserBalanceInFirestore(user.uid, nextCoins, user.beans).catch(() => {});
    addTransaction({
      type: "gift_sent",
      title: `Store: ${item.name}`,
      amountLabel: `-${item.price.toLocaleString()} coins`,
      status: "Completed",
    });
    showToast(`Purchased & equipped ${item.name}!`);
  };

  const handleEquipStoreItem = (item: StoreItem) => {
    if (item.category === "frame") {
      const next = user.equippedFrameId === item.id ? undefined : item.id;
      updateUser({ equippedFrameId: next });
      showToast(next ? `Equipped ${item.name}` : `Unequipped ${item.name}`);
      return;
    }
    if (item.category === "bubble") {
      const next = user.equippedBubbleId === item.id ? undefined : item.id;
      updateUser({ equippedBubbleId: next });
      showToast(next ? `Equipped ${item.name}` : `Unequipped ${item.name}`);
      return;
    }
    const next = user.equippedEntryId === item.id ? undefined : item.id;
    updateUser({ equippedEntryId: next });
    showToast(next ? `Equipped ${item.name}` : `Unequipped ${item.name}`);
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

  const handleSeedFirestore = async () => {
    try {
      const res = await seedAllFirestoreCollections({
        user,
        hosts,
        agencies,
        coinSellers,
        gifts,
        coinPackages,
        transactions,
        banners,
        reports,
      });
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not seed Firestore");
    }
  };

  // Mandatory Google Sign-In Gate — First screen of the app
  if (!authReady) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[radial-gradient(circle_at_15%_10%,#7B1FA2_0%,#2E0A5E_45%,#120326_100%)] text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-[20px] overflow-hidden shadow-[0_12px_36px_rgba(255,46,147,0.45)] border border-pink-300/35">
            <img
              src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
              alt="NEXO Live"
              className="w-full h-full object-cover scale-[1.18]"
            />
          </div>
          <div className="text-xs font-semibold text-pink-200/85">Loading NEXO Live...</div>
        </div>
      </div>
    );
  }

  if (!authUid) {
    return (
      <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[radial-gradient(circle_at_15%_10%,#7B1FA2_0%,#2E0A5E_45%,#120326_100%)] md:p-5 overflow-hidden">
        <main className="relative w-full h-[100dvh] md:w-[404px] md:h-[min(856px,94dvh)] md:rounded-[38px] md:border md:border-white/22 md:shadow-[0_32px_95px_rgba(255,46,147,0.28)] overflow-hidden bg-[#3B127E] shrink-0">
          <GoogleLoginScreen
            onSuccess={(profile) => {
              setUser((prev) => ({
                ...prev,
                ...profile,
              }));
              if (profile.uid) setAuthUid(profile.uid);
            }}
            onToast={showToast}
          />
          {toast && (
            <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white whitespace-nowrap shadow-xl pointer-events-none">
              {toast}
            </div>
          )}
        </main>
      </div>
    );
  }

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
          giftsError={giftsError}
          coinPackages={coinPackages}
          transactions={transactions}
          banners={banners}
          reports={reports}
          onClose={() => setScreen("profile")}
          onAddGift={(gift) => {
            void createGiftInFirestore(gift)
              .then(() => {
                showToast(`Published gift "${gift.name}" live to Firestore!`);
              })
              .catch((err) => {
                showToast(
                  err instanceof Error && err.message.toLowerCase().includes("permission")
                    ? "Permission denied — publish firestore.rules in Firebase Console"
                    : "Failed to save gift to Firestore"
                );
              });
          }}
          onToggleGiftActive={(giftId, active) => {
            void updateGiftInFirestore(giftId, { active })
              .then(() => showToast(active ? "Gift set Active" : "Gift hidden"))
              .catch(() => showToast("Could not update gift (check Firestore rules)"));
          }}
          onDeleteGift={(giftId) => {
            void deleteGiftInFirestore(giftId)
              .then(() => showToast("Gift deleted from Firestore"))
              .catch(() => showToast("Could not delete gift (check Firestore rules)"));
          }}
          onTestGift={(gift) => {
            const burstId = Date.now();
            setGiftBurst({
              id: burstId,
              senderName: (user.name || "Admin").split(" ")[0],
              recipientName: "Test Preview",
              gift,
            });
            const maxDurationMs = gift.videoUrl ? 15000 : 2900;
            window.setTimeout(() => {
              setGiftBurst((prev) => (prev?.id === burstId ? null : prev));
            }, maxDurationMs);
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
          onSeedFirestore={handleSeedFirestore}
          onToast={showToast}
        />
        {giftBurst && (
          <div className="fixed inset-0 z-[75]">
            <FullScreenGiftOverlay
              burst={giftBurst}
              onFinish={() => setGiftBurst(null)}
            />
          </div>
        )}
        {toast && (
          <div className="fixed top-5 right-5 z-[80] px-4 py-2 rounded-full bg-black/80 border border-pink-400/50 text-xs font-semibold text-white shadow-xl">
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
    screen !== "guest-live" &&
    screen !== "video-call" &&
    screen !== "settings";

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[radial-gradient(circle_at_15%_10%,#7B1FA2_0%,#2E0A5E_45%,#120326_100%)] md:p-5 overflow-hidden">
      {/* Optional Desktop Side Screen Navigator (never affects mobile UI) */}
      <aside className="hidden xl:flex flex-col w-[220px] mr-8 h-[min(860px,92dvh)] rounded-[28px] bg-white/6 backdrop-blur-md border border-white/12 p-4 shrink-0">
        <div className="mb-3 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl overflow-hidden border border-pink-300/35 shadow-md shrink-0">
            <img
              src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
              alt="NEXO Live"
              className="w-full h-full object-cover scale-[1.18]"
            />
          </div>
          <div className="min-w-0">
            <div className="text-base font-extrabold text-white tracking-tight leading-tight">NEXO Live</div>
            <div className="text-[10px] text-pink-200/75">All Screens &amp; Flows</div>
          </div>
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
            onOpenBroadcastSheet={() => setBroadcastSheetOpen(true)}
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
            host={currentHost}
            currentUser={user}
            roomMessages={roomMessages}
            initialLanguage={activeRoomLang}
            seatCount={activeHost?.seatCount || activeSeatCount}
            onSendRoomMessage={handleSendRoomMessage}
            onClose={() => handleCloseActiveRoom(activeHost?.id)}
            onOpenGift={(host) => {
              setGiftPkSide(undefined);
              setGiftTarget(host);
            }}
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
                hosts.find((h) => h.name === activeThread?.participantName) || currentHost;
              setActiveHost(matched);
              setScreen("video-call");
            }}
            onOpenGift={() => {
              const matched =
                hosts.find((h) => h.name === activeThread?.participantName) || currentHost;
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

        {(screen === "go-live" || screen === "guest-live" || screen === "video-call") && (
          <LiveBroadcastScreen
            mode={screen}
            host={currentHost}
            currentUser={user}
            messages={roomMessages}
            pkScores={pkScores}
            onResetPkScores={() => setPkScores({ pink: 0, blue: 0 })}
            onSendMessage={handleSendRoomMessage}
            onOpenGift={(host, pkSide) => {
              setGiftPkSide(pkSide);
              setGiftTarget(host);
            }}
            onLiveStatusChange={(isLive, roomName) => {
              if (!user.uid) return;
              const liveId = activeHost?.id || `live_${user.uid}`;
              const liveDoc: HostItem = {
                ...(activeHost || selfHostFallback),
                id: liveId,
                channelName: roomName,
                isOnline: true,
              };
              if (isLive) {
                setHosts((prev) => {
                  const rest = prev.filter((h) => h.id !== liveDoc.id);
                  return [liveDoc, ...rest];
                });
                void createPartyRoomInFirestore(liveDoc).catch(() => {});
              } else {
                setHosts((prev) => prev.filter((h) => h.id !== liveDoc.id));
                void deleteRoomInFirestore(liveDoc.id).catch(() => {});
              }
            }}
            onClose={() => handleCloseActiveRoom(activeHost?.id)}
            onToast={showToast}
          />
        )}

        {screen === "settings" && (
          <SettingsScreen
            user={user}
            settings={settings}
            onUpdateSettings={setSettings}
            onChangeRoomLanguage={setActiveRoomLang}
            onClearCache={handleClearCache}
            onNavigate={setScreen}
            onLogout={handleLogout}
            onDeleteAccount={handleDeleteAccount}
            onToast={showToast}
          />
        )}

        {screen === "store" && (
          <StoreScreen
            user={user}
            onNavigate={setScreen}
            onBuyItem={handleBuyStoreItem}
            onEquipItem={handleEquipStoreItem}
          />
        )}

        {screen === "backpack" && (
          <BackpackScreen
            user={user}
            onNavigate={setScreen}
            onEquipItem={handleEquipStoreItem}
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
            giftsError={giftsError}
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
            onToast={showToast}
          />
        )}

        {/* Bottom Navigation */}
        {showBottomNav && (
          <BottomNav
            currentScreen={screen}
            onNavigate={setScreen}
            onOpenBroadcastSheet={() => setBroadcastSheetOpen(true)}
            unreadCount={unreadCount}
          />
        )}

        {/* Shared Broadcast & Rooms Bottom Sheet (Center Camera + Home Mic button) */}
        <BroadcastSheet
          open={broadcastSheetOpen}
          onClose={() => setBroadcastSheetOpen(false)}
          onCreateGuestRoom={handleCreateGuestRoom}
          onCreatePartyRoom={handleCreatePartyRoom}
          onStartGoLive={handleStartGoLive}
        />

        {/* Gift Tray Sheet (live Firestore active gifts only, zero demo gifts) */}
        <GiftSheet
          open={Boolean(giftTarget)}
          recipientName={
            giftPkSide
              ? `${giftPkSide === "pink" ? "Pink Team" : "Blue Team"} (${giftTarget?.name || currentHost.name})`
              : giftTarget?.name || currentHost.name
          }
          userCoins={user.coins}
          gifts={gifts}
          giftsError={giftsError}
          onClose={() => {
            setGiftTarget(null);
            setGiftPkSide(undefined);
          }}
          onSendGift={handleSendGift}
          onOpenStore={() => setScreen("coins-store")}
        />

        {/* Full-Screen Animated / Video Gift Overlay */}
        {giftBurst && (
          <FullScreenGiftOverlay
            burst={giftBurst}
            onFinish={() => setGiftBurst(null)}
          />
        )}

        {/* Visible Firestore error message banner on screen */}
        {giftsError && !giftsErrorDismissed && !giftTarget && screen !== "gifts" && (
          <div className="absolute top-3 inset-x-3 z-[60] rounded-2xl bg-[#3B0D2C]/95 backdrop-blur-md border border-rose-400/60 px-3 py-2 shadow-xl flex items-start gap-2 text-[11px] text-rose-100">
            <div className="flex-1 min-w-0 break-words">
              <span className="font-bold text-white">Firestore gifts error: </span>
              {giftsError}
            </div>
            <button
              type="button"
              onClick={() => setGiftsErrorDismissed(true)}
              aria-label="Dismiss Firestore error"
              className="text-rose-200 hover:text-white font-bold px-1 shrink-0 cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {/* Offline Connectivity Banner (shown only when internet is disconnected) */}
        {!isOnline && (
          <div className="absolute top-3 inset-x-3 z-[65] rounded-2xl bg-rose-950/95 backdrop-blur-md border border-rose-400/60 px-3 py-2 shadow-xl text-center text-[11px] font-semibold text-rose-100">
            No internet connection. Reconnecting when network returns...
          </div>
        )}

        {/* Toast Notification */}
        {toast && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white whitespace-nowrap shadow-xl pointer-events-none">
            {toast}
          </div>
        )}
      </main>
    </div>
  );
}
