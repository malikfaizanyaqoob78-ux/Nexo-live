/**
 * ============================================================================
 * FIREBASE SERVICE (Authentication, Firestore, Storage, Analytics)
 * Connected to user's Firebase project (`src/config.ts`).
 * ============================================================================
 */
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAnalytics, isSupported as isAnalyticsSupported } from "firebase/analytics";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut as firebaseSignOut,
  deleteUser,
  onAuthStateChanged,
  type Auth,
  type User as FirebaseUser,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  limit,
  query,
  serverTimestamp,
  where,
  onSnapshot,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  type FirebaseStorage,
} from "firebase/storage";
import {
  BOOTSTRAP_ADMIN_EMAIL,
  firebaseConfig,
  FIRESTORE_COLLECTIONS,
  FIRESTORE_DATABASE_ID,
  isFirebaseConfigured,
} from "../config";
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

// ----------------------------------------------------------------------------
// STRUCTURED FIRESTORE ERROR HANDLING (per firebase-integration-rpc skill)
// ----------------------------------------------------------------------------
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;
let connectionTested = false;

function ensureFirebase() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (!appInstance) {
    appInstance = initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance =
      FIRESTORE_DATABASE_ID && FIRESTORE_DATABASE_ID !== "(default)"
        ? getFirestore(appInstance, FIRESTORE_DATABASE_ID)
        : getFirestore(appInstance);
    storageInstance = getStorage(appInstance);
    if (typeof window !== "undefined") {
      void isAnalyticsSupported()
        .then((ok) => {
          if (ok && appInstance) {
            getAnalytics(appInstance);
          }
        })
        .catch(() => {});
    }
  }
  if (!connectionTested && dbInstance) {
    connectionTested = true;
    void getDocFromServer(doc(dbInstance, "test", "connection")).catch((error) => {
      if (error instanceof Error && error.message.includes("the client is offline")) {
        console.error("Please check your Firebase configuration.");
      }
    });
  }
  return {
    app: appInstance,
    auth: authInstance!,
    db: dbInstance!,
    storage: storageInstance!,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: authInstance?.currentUser?.uid,
      email: authInstance?.currentUser?.email,
      emailVerified: authInstance?.currentUser?.emailVerified,
      isAnonymous: authInstance?.currentUser?.isAnonymous,
      tenantId: authInstance?.currentUser?.tenantId,
      providerInfo:
        authInstance?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFirebaseStatus() {
  return {
    configured: isFirebaseConfigured(),
    projectId: firebaseConfig.projectId,
    databaseId: FIRESTORE_DATABASE_ID,
    collections: Object.values(FIRESTORE_COLLECTIONS),
  };
}

// ----------------------------------------------------------------------------
// DEVICE ID & AUTHENTICATION (Real Firebase Google / Gmail Sign-In)
// ----------------------------------------------------------------------------
const DEVICE_ID_STORAGE_KEY = "nexo_device_id_v1";

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "web_unknown";
  try {
    const existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `web_${crypto.randomUUID()}`
        : `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `web_${Date.now().toString(36)}`;
  }
}

export function formatAuthError(err: unknown): string {
  const e = err as { code?: string; message?: string } | null;
  const code = e?.code || "";
  if (code === "auth/unauthorized-domain") {
    return `This domain (${window.location.hostname}) is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (code === "auth/popup-blocked") {
    return "Popup was blocked by the browser. Allow popups for this site and try again.";
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Google sign-in popup was closed before completing login.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Google sign-in is disabled. Enable it in Firebase Console → Authentication → Sign-in method → Google.";
  }
  if (code === "auth/network-request-failed") {
    return "Network error during sign-in. Check your connection and try again.";
  }
  if (code === "auth/invalid-email") {
    return "Please enter a valid email address.";
  }
  if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
    return "Incorrect email or password.";
  }
  if (code === "auth/user-not-found") {
    return "No account found with that email.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this email already exists.";
  }
  return e?.message || "Authentication failed. Please try again.";
}

function stableNexoId(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) | 0;
  }
  return String(10000000 + (Math.abs(hash) % 89999999));
}

export async function syncAuthenticatedUserDoc(
  fbUser: FirebaseUser
): Promise<Partial<UserProfile>> {
  const fb = ensureFirebase();
  const deviceId = getOrCreateDeviceId();
  const displayName = fbUser.displayName || fbUser.email?.split("@")[0] || "NEXO User";
  const email = fbUser.email || "";
  const photo = fbUser.photoURL || "";

  const fallbackFields: Partial<UserProfile> = {
    uid: fbUser.uid,
    userId: fbUser.uid,
    name: displayName,
    email,
    photo,
    avatarUrl: photo || undefined,
    deviceId,
    coins: 0,
    level: 1,
    playsToday: 0,
    viewsToday: 0,
    nexoId: stableNexoId(fbUser.uid),
  };

  if (!fb) return fallbackFields;

  const userRef = doc(fb.db, FIRESTORE_COLLECTIONS.users, fbUser.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const newDoc = {
        uid: fbUser.uid,
        userId: fbUser.uid,
        name: displayName,
        email,
        photo,
        avatarUrl: photo,
        deviceId,
        coins: 0,
        level: 1,
        playsToday: 0,
        viewsToday: 0,
        beans: 0,
        vipTier: 0,
        nexoId: stableNexoId(fbUser.uid),
        gender: "They/Them" as const,
        age: 24,
        country: "Global",
        countryCode: "US" as const,
        followers: 0,
        following: 0,
        visitors: 0,
        bio: "Live on NEXO Live",
        completedSignup: false,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
      };
      await setDoc(userRef, newDoc, { merge: true });
      return {
        uid: newDoc.uid,
        userId: newDoc.userId,
        name: newDoc.name,
        email: newDoc.email,
        photo: newDoc.photo,
        avatarUrl: newDoc.avatarUrl || undefined,
        deviceId: newDoc.deviceId,
        coins: newDoc.coins,
        level: newDoc.level,
        playsToday: newDoc.playsToday,
        viewsToday: newDoc.viewsToday,
        beans: newDoc.beans,
        vipTier: newDoc.vipTier,
        nexoId: newDoc.nexoId,
        followers: newDoc.followers,
        following: newDoc.following,
        visitors: newDoc.visitors,
        bio: newDoc.bio,
      };
    }

    const existing = snap.data() as Record<string, unknown>;
    const existingPhoto =
      (typeof existing.photo === "string" && existing.photo.trim()) ||
      (typeof existing.avatarUrl === "string" && existing.avatarUrl.trim()) ||
      "";
    const resolvedPhoto = existingPhoto || photo;
    const mergedUpdates = {
      uid: fbUser.uid,
      userId: fbUser.uid,
      name: (displayName || String(existing.name || "NEXO User")).slice(0, 120),
      email: (email || String(existing.email || "")).slice(0, 160),
      photo: resolvedPhoto,
      avatarUrl: resolvedPhoto,
      deviceId,
      coins: typeof existing.coins === "number" && existing.coins >= 0 ? existing.coins : 0,
      beans: typeof existing.beans === "number" && existing.beans >= 0 ? existing.beans : 0,
      level: typeof existing.level === "number" && existing.level >= 1 ? existing.level : 1,
      playsToday: typeof existing.playsToday === "number" && existing.playsToday >= 0 ? existing.playsToday : 0,
      viewsToday: typeof existing.viewsToday === "number" && existing.viewsToday >= 0 ? existing.viewsToday : 0,
      lastLoginAt: serverTimestamp(),
    };
    await setDoc(userRef, mergedUpdates, { merge: true });
    return {
      uid: mergedUpdates.uid,
      userId: mergedUpdates.userId,
      name: mergedUpdates.name,
      email: mergedUpdates.email,
      photo: mergedUpdates.photo,
      avatarUrl: mergedUpdates.avatarUrl || undefined,
      deviceId: mergedUpdates.deviceId,
      coins: mergedUpdates.coins,
      level: mergedUpdates.level,
      playsToday: mergedUpdates.playsToday,
      viewsToday: mergedUpdates.viewsToday,
      beans: typeof existing.beans === "number" ? existing.beans : 0,
      vipTier: typeof existing.vipTier === "number" ? existing.vipTier : 0,
      nexoId: typeof existing.nexoId === "string" ? existing.nexoId : stableNexoId(fbUser.uid),
      followers: typeof existing.followers === "number" ? existing.followers : 0,
      following: typeof existing.following === "number" ? existing.following : 0,
      visitors: typeof existing.visitors === "number" ? existing.visitors : 0,
      bio: typeof existing.bio === "string" ? existing.bio : "Live on NEXO Live",
    };
  } catch (err) {
    console.warn("Could not sync user doc to Firestore:", err);
    return fallbackFields;
  }
}

export function subscribeAuthState(callback: (user: FirebaseUser | null) => void): Unsubscribe {
  const fb = ensureFirebase();
  if (!fb) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(fb.auth, callback);
}

export function getCurrentAuthUser(): FirebaseUser | null {
  const fb = ensureFirebase();
  return fb?.auth.currentUser || null;
}

export async function loginWithGoogle() {
  const fb = ensureFirebase();
  if (!fb) {
    throw new Error("Firebase is not configured. Check src/config.ts.");
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const res = await signInWithPopup(fb.auth, provider);
  const syncedProfile = await syncAuthenticatedUserDoc(res.user);
  return {
    mode: "firebase" as const,
    uid: res.user.uid,
    email: res.user.email || "",
    name: res.user.displayName || "NEXO User",
    photoURL: res.user.photoURL || undefined,
    profile: syncedProfile,
  };
}

export async function loginWithEmail(email: string, password: string) {
  const fb = ensureFirebase();
  if (!fb) {
    throw new Error("Firebase is not configured. Check src/config.ts.");
  }
  const res = await signInWithEmailAndPassword(fb.auth, email, password);
  return {
    mode: "firebase" as const,
    uid: res.user.uid,
    email: res.user.email || email,
    name: res.user.displayName || email.split("@")[0],
  };
}

export async function registerWithEmail(email: string, password: string, name: string) {
  const fb = ensureFirebase();
  if (!fb) {
    throw new Error("Firebase is not configured. Check src/config.ts.");
  }
  const res = await createUserWithEmailAndPassword(fb.auth, email, password);
  return {
    mode: "firebase" as const,
    uid: res.user.uid,
    email: res.user.email || email,
    name,
  };
}

export async function resetPassword(email: string): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) {
    throw new Error("Firebase is not configured. Check src/config.ts.");
  }
  const cleanEmail = email.trim();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("Enter a valid email address first.");
  }
  await sendPasswordResetEmail(fb.auth, cleanEmail);
}

export async function signOutUser() {
  const fb = ensureFirebase();
  if (!fb) return;
  await firebaseSignOut(fb.auth);
}

export async function deleteCurrentUserAccount(): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) {
    throw new Error("No signed-in user found.");
  }
  const current = fb.auth.currentUser;
  await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.users, current.uid)).catch(() => {});
  try {
    await deleteUser(current);
  } catch (err) {
    const code = (err as { code?: string })?.code || "";
    if (code === "auth/requires-recent-login") {
      throw new Error("Please log out, sign back in with Google, and tap Delete Account again to confirm.");
    }
    throw err;
  }
}

// ----------------------------------------------------------------------------
// REAL-TIME onSnapshot LISTENERS FOR ALL 10 COLLECTIONS
// ----------------------------------------------------------------------------
function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  onData: (items: T[]) => void,
  maxItems = 50
): Unsubscribe {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  const q = query(collection(fb.db, collectionName), limit(maxItems));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) return;
      const items = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<T, "id">),
      })) as T[];
      onData(items);
    },
    (error) => {
      console.warn(`Snapshot listener warning on ${collectionName}:`, error.message);
    }
  );
}

export const subscribeHosts = (cb: (items: HostItem[]) => void) =>
  subscribeCollection<HostItem>(FIRESTORE_COLLECTIONS.hosts, cb);

export const subscribeRooms = (cb: (items: HostItem[]) => void) =>
  subscribeCollection<HostItem>(FIRESTORE_COLLECTIONS.rooms, cb);

export const subscribeAgencies = (cb: (items: AgencyItem[]) => void) =>
  subscribeCollection<AgencyItem>(FIRESTORE_COLLECTIONS.agencies, cb, 30);

export const subscribeCoinSellers = (cb: (items: CoinSellerItem[]) => void) =>
  subscribeCollection<CoinSellerItem>(FIRESTORE_COLLECTIONS.coinSellers, cb, 30);

function artworkKeyToGlyph(artworkKey?: string): string {
  const key = (artworkKey || "").toLowerCase().trim();
  if (!key) return "🎁";
  if (key.includes("rose") || key.includes("flower")) return "🌹";
  if (key.includes("heart") || key.includes("love")) return "💖";
  if (key.includes("diamond") || key.includes("gem")) return "💎";
  if (key.includes("crown") || key.includes("royal") || key.includes("king")) return "👑";
  if (key.includes("car") || key.includes("ferrari") || key.includes("lamborghini")) return "🏎️";
  if (key.includes("rocket") || key.includes("jet") || key.includes("plane")) return "🚀";
  if (key.includes("castle") || key.includes("palace")) return "🏰";
  if (key.includes("yacht") || key.includes("ship") || key.includes("boat")) return "🛥️";
  if (key.includes("ring")) return "💍";
  if (key.includes("star")) return "🌟";
  if (key.includes("fire") || key.includes("phoenix")) return "🔥";
  if (key.includes("cake") || key.includes("party")) return "🎂";
  if (key.includes("music") || key.includes("mic")) return "🎤";
  return "🎁";
}

function normalizeGiftDoc(id: string, raw: Record<string, unknown>): GiftItem {
  const rawCoinPrice = Number(raw.coinPrice ?? raw.price ?? raw.coins ?? 0);
  const coinPrice =
    Number.isFinite(rawCoinPrice) && rawCoinPrice >= 0 ? Math.round(rawCoinPrice) : 0;
  const rawBeans = Number(raw.beansValue ?? raw.beans ?? Math.round(coinPrice * 0.8));
  const beansValue =
    Number.isFinite(rawBeans) && rawBeans >= 0
      ? Math.round(rawBeans)
      : Math.round(coinPrice * 0.8);
  const category =
    typeof raw.category === "string" && raw.category.trim()
      ? raw.category.trim()
      : "General";
  const imageUrl =
    typeof raw.imageUrl === "string" && raw.imageUrl.trim()
      ? raw.imageUrl.trim()
      : undefined;
  const videoUrl =
    typeof raw.videoUrl === "string" && raw.videoUrl.trim()
      ? raw.videoUrl.trim()
      : undefined;
  const artworkKey =
    typeof raw.artworkKey === "string" && raw.artworkKey.trim()
      ? raw.artworkKey.trim()
      : undefined;
  const emoji =
    typeof raw.emoji === "string" && raw.emoji.trim()
      ? raw.emoji.trim()
      : artworkKeyToGlyph(artworkKey);

  return {
    id,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim() : "Gift",
    coinPrice,
    price: coinPrice,
    beansValue,
    category,
    artworkKey,
    emoji,
    accentColor:
      typeof raw.accentColor === "string" && raw.accentColor.trim()
        ? raw.accentColor.trim()
        : "#FF2E93",
    imageUrl,
    thumbnailUrl: imageUrl,
    videoUrl,
    active: raw.active === true,
  };
}

export function subscribeGifts(
  cb: (items: GiftItem[]) => void,
  onError?: (errMessage: string) => void
): Unsubscribe {
  const fb = ensureFirebase();
  if (!fb) {
    cb([]);
    onError?.("Firebase is not configured for project nexo-live-22916.");
    return () => {};
  }
  const q = query(
    collection(fb.db, FIRESTORE_COLLECTIONS.gifts),
    where("active", "==", true),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) =>
        normalizeGiftDoc(d.id, d.data() as Record<string, unknown>)
      );
      cb(items);
    },
    (error) => {
      const formatted = error.code ? `${error.code}: ${error.message}` : error.message;
      console.error("Firestore gifts onSnapshot error:", formatted);
      cb([]);
      onError?.(formatted);
    }
  );
}

export const subscribeCoinPackages = (cb: (items: CoinPackage[]) => void) =>
  subscribeCollection<CoinPackage>(FIRESTORE_COLLECTIONS.coinPackages, cb, 20);

export function subscribeBanners(cb: (items: BannerItem[]) => void): Unsubscribe {
  const fb = ensureFirebase();
  if (!fb) return () => {};
  const q = query(
    collection(fb.db, FIRESTORE_COLLECTIONS.banners),
    where("active", "==", true),
    limit(10)
  );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) return;
      cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BannerItem, "id">) })));
    },
    (error) => {
      console.warn(`Snapshot listener warning on ${FIRESTORE_COLLECTIONS.banners}:`, error.message);
    }
  );
}

export function subscribeTransactions(
  cb: (items: WalletTransaction[]) => void
): Unsubscribe {
  const fb = ensureFirebase();
  const user = fb?.auth.currentUser;
  if (!fb || !user) return () => {};
  const isAdmin = user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL;
  const q = isAdmin
    ? query(collection(fb.db, FIRESTORE_COLLECTIONS.transactions), limit(50))
    : query(
        collection(fb.db, FIRESTORE_COLLECTIONS.transactions),
        where("userId", "==", user.uid),
        limit(50)
      );
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) return;
      cb(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WalletTransaction, "id">) })));
    },
    (error) => {
      console.warn("Transactions listener warning:", error.message);
    }
  );
}

export function subscribeReports(cb: (items: ReportItem[]) => void): Unsubscribe {
  const fb = ensureFirebase();
  const user = fb?.auth.currentUser;
  if (!fb || !user || !user.emailVerified || user.email !== BOOTSTRAP_ADMIN_EMAIL) {
    return () => {};
  }
  return subscribeCollection<ReportItem>(FIRESTORE_COLLECTIONS.reports, cb, 50);
}

// ----------------------------------------------------------------------------
// FIRESTORE CRUD HELPERS (with structured handleFirestoreError)
// ----------------------------------------------------------------------------
function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) clean[k] = v;
  }
  return clean;
}

export async function saveUserProfileToFirestore(user: UserProfile): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const uid = fb.auth.currentUser.uid;
  const path = `${FIRESTORE_COLLECTIONS.users}/${uid}`;
  const payload = stripUndefined({
    ...user,
    uid,
    userId: uid,
    name: (user.name || "NEXO User").slice(0, 120),
    email: (user.email || fb.auth.currentUser.email || "").slice(0, 160),
    photo: user.photo || user.avatarUrl || fb.auth.currentUser.photoURL || "",
    deviceId: user.deviceId || getOrCreateDeviceId(),
    coins: Math.max(0, Number(user.coins) || 0),
    beans: Math.max(0, Number(user.beans) || 0),
    level: Math.max(1, Number(user.level) || 1),
    playsToday: Math.max(0, Number(user.playsToday) || 0),
    viewsToday: Math.max(0, Number(user.viewsToday) || 0),
  });
  try {
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.users, uid), payload, { merge: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("permission")) {
      console.warn(
        `Firestore denied write to ${path}. Publish firestore.rules in Firebase Console → ${firebaseConfig.projectId} → Firestore Database → Rules.`
      );
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserBalanceInFirestore(
  uid: string,
  coins: number,
  beans: number
): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const targetUid = fb.auth.currentUser.uid;
  const path = `${FIRESTORE_COLLECTIONS.users}/${targetUid}`;
  try {
    await updateDoc(doc(fb.db, FIRESTORE_COLLECTIONS.users, targetUid), {
      coins: Math.max(0, coins),
      beans: Math.max(0, beans),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("permission")) {
      console.warn(
        `Firestore denied update on ${path}. Publish firestore.rules in Firebase Console → ${firebaseConfig.projectId} → Firestore Database → Rules.`
      );
      return;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchHostsFromFirestore(): Promise<HostItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  try {
    const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.hosts), limit(50)));
    if (snap.empty) return null;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HostItem, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FIRESTORE_COLLECTIONS.hosts);
  }
}

export async function fetchAgenciesFromFirestore(): Promise<AgencyItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  try {
    const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.agencies), limit(30)));
    if (snap.empty) return null;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AgencyItem, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FIRESTORE_COLLECTIONS.agencies);
  }
}

export async function fetchCoinSellersFromFirestore(): Promise<CoinSellerItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  try {
    const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.coinSellers), limit(30)));
    if (snap.empty) return null;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CoinSellerItem, "id">) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FIRESTORE_COLLECTIONS.coinSellers);
  }
}

export async function fetchGiftsFromFirestore(): Promise<GiftItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  try {
    const snap = await getDocs(
      query(
        collection(fb.db, FIRESTORE_COLLECTIONS.gifts),
        where("active", "==", true),
        limit(100)
      )
    );
    if (snap.empty) return [];
    return snap.docs.map((d) =>
      normalizeGiftDoc(d.id, d.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, FIRESTORE_COLLECTIONS.gifts);
  }
}

function sanitizeRoomPayload(room: HostItem, ownerUid: string): Record<string, unknown> {
  return stripUndefined({
    ...room,
    name: (room.name || "NEXO Host").trim().slice(0, 80),
    roomTitle: (room.roomTitle || "Live Room").trim().slice(0, 100),
    channelName: (room.channelName || `room_${room.id}`)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 64),
    roomType: room.roomType === "Video Room" ? "Video Room" : "Audio Room",
    ownerUid,
  });
}

export async function createHostSessionInFirestore(host: HostItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.hosts}/${host.id}`;
  const payload = sanitizeRoomPayload(host, fb.auth.currentUser.uid);
  try {
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, host.id), payload, { merge: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("permission")) {
      console.warn(
        `Firestore denied write to ${path}. Publish firestore.rules in Firebase Console → ${firebaseConfig.projectId} → Firestore Database → Rules.`
      );
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createPartyRoomInFirestore(room: HostItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const roomPath = `${FIRESTORE_COLLECTIONS.rooms}/${room.id}`;
  const payload = sanitizeRoomPayload(room, fb.auth.currentUser.uid);
  try {
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.rooms, room.id), payload, { merge: true });
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, room.id), payload, { merge: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("permission")) {
      console.warn(
        `Firestore denied write to ${roomPath}. Publish firestore.rules in Firebase Console → ${firebaseConfig.projectId} → Firestore Database → Rules.`
      );
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, roomPath);
  }
}

export async function deleteRoomInFirestore(roomId: string): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  try {
    await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.rooms, roomId)).catch(() => {});
    await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, roomId)).catch(() => {});
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${FIRESTORE_COLLECTIONS.rooms}/${roomId}`);
  }
}

export async function createAgencyInFirestore(agency: Omit<AgencyItem, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return null;
  try {
    const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.agencies), {
      ...agency,
      ownerUid: fb.auth.currentUser.uid,
    });
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, FIRESTORE_COLLECTIONS.agencies);
  }
}

export async function createGiftInFirestore(gift: Omit<GiftItem, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) {
    throw new Error("Sign in as admin to add gifts to Firestore.");
  }
  const coinPrice = Math.max(0, Number(gift.coinPrice ?? gift.price) || 0);
  const payload = stripUndefined({
    name: gift.name,
    coinPrice,
    price: coinPrice,
    coins: coinPrice,
    beansValue: gift.beansValue,
    category: gift.category,
    artworkKey: gift.artworkKey,
    imageUrl: gift.imageUrl || gift.thumbnailUrl,
    videoUrl: gift.videoUrl,
    emoji: gift.emoji,
    accentColor: gift.accentColor,
    active: gift.active === true,
    createdAt: serverTimestamp(),
  });
  try {
    const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.gifts), payload);
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, FIRESTORE_COLLECTIONS.gifts);
  }
}

export async function updateGiftInFirestore(
  giftId: string,
  updates: Partial<GiftItem>
): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.gifts}/${giftId}`;
  const resolvedCoinPrice = updates.coinPrice ?? updates.price;
  const payload = stripUndefined({
    ...updates,
    ...(resolvedCoinPrice !== undefined
      ? { coinPrice: resolvedCoinPrice, price: resolvedCoinPrice, coins: resolvedCoinPrice }
      : {}),
    updatedAt: serverTimestamp(),
  });
  try {
    await updateDoc(doc(fb.db, FIRESTORE_COLLECTIONS.gifts, giftId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGiftInFirestore(giftId: string): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.gifts}/${giftId}`;
  try {
    await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.gifts, giftId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCoinPackageInFirestore(pkg: Omit<CoinPackage, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return null;
  try {
    const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.coinPackages), pkg);
    return created.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, FIRESTORE_COLLECTIONS.coinPackages);
  }
}

export async function saveTransactionInFirestore(tx: WalletTransaction): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.transactions}/${tx.id}`;
  const payload = stripUndefined({
    ...tx,
    userId: tx.userId || fb.auth.currentUser.uid,
  });
  try {
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.transactions, tx.id), payload, { merge: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.toLowerCase().includes("permission")) {
      console.warn(
        `Firestore denied write to ${path}. Publish firestore.rules in Firebase Console → ${firebaseConfig.projectId} → Firestore Database → Rules.`
      );
      return;
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveBannerInFirestore(banner: BannerItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.banners}/${banner.id}`;
  try {
    await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.banners, banner.id), banner, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateReportStatusInFirestore(
  reportId: string,
  status: ReportItem["status"]
): Promise<void> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) return;
  const path = `${FIRESTORE_COLLECTIONS.reports}/${reportId}`;
  try {
    await updateDoc(doc(fb.db, FIRESTORE_COLLECTIONS.reports, reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ----------------------------------------------------------------------------
// FIREBASE STORAGE HELPERS (avatars/, covers/, gifts/)
// ----------------------------------------------------------------------------
async function fileToResizedDataUrl(file: File, maxSize = 512): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file"));
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch {
          resolve(rawUrl);
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadUserAvatar(uid: string, file: File): Promise<string> {
  const fb = ensureFirebase();
  const dataUrlPromise = fileToResizedDataUrl(file, 512);
  if (!fb || !fb.auth.currentUser) {
    return dataUrlPromise;
  }
  try {
    const storageRef = ref(
      fb.storage,
      `avatars/${fb.auth.currentUser.uid || uid}/${Date.now()}_${file.name}`
    );
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  } catch (err) {
    console.warn("Storage upload unavailable, using compressed local DP:", err);
    return dataUrlPromise;
  }
}

export async function uploadStreamCover(hostId: string, file: File): Promise<string> {
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const storageRef = ref(fb.storage, `covers/${hostId}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

const ALLOWED_GIFT_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const MAX_GIFT_IMAGE_BYTES = 4 * 1024 * 1024;
const MAX_GIFT_VIDEO_BYTES = 25 * 1024 * 1024;

export async function uploadGiftImage(giftId: string, file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed for gift thumbnails.");
  }
  if (file.size <= 0 || file.size > MAX_GIFT_IMAGE_BYTES) {
    throw new Error("Gift image must be under 4 MB.");
  }
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const storageRef = ref(fb.storage, `gifts/${giftId}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

export async function uploadGiftVideo(giftId: string, file: File): Promise<string> {
  if (!ALLOWED_GIFT_VIDEO_TYPES.has(file.type)) {
    throw new Error("Gift video must be MP4, WebM, or MOV format.");
  }
  if (file.size <= 0 || file.size > MAX_GIFT_VIDEO_BYTES) {
    throw new Error("Gift video must be under 25 MB.");
  }
  const fb = ensureFirebase();
  if (!fb || !fb.auth.currentUser) {
    return URL.createObjectURL(file);
  }
  const storageRef = ref(fb.storage, `gifts/videos/${giftId}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// ----------------------------------------------------------------------------
// ONE-CLICK SEEDER FOR ALL 10 COLLECTIONS (requires signed-in admin/user)
// ----------------------------------------------------------------------------
export async function seedAllFirestoreCollections(seed: {
  user: UserProfile;
  hosts: HostItem[];
  agencies: AgencyItem[];
  coinSellers: CoinSellerItem[];
  gifts: GiftItem[];
  coinPackages: CoinPackage[];
  transactions: WalletTransaction[];
  banners: BannerItem[];
  reports: ReportItem[];
}): Promise<{ seeded: boolean; message: string }> {
  const fb = ensureFirebase();
  if (!fb) {
    return { seeded: false, message: "Firebase is not configured yet." };
  }
  const authUser = fb.auth.currentUser;
  if (!authUser) {
    return {
      seeded: false,
      message: "Please click 'Test Gmail Login' first so Firestore accepts your authenticated write.",
    };
  }
  const uid = authUser.uid;
  try {
    await Promise.all([
      setDoc(
        doc(fb.db, FIRESTORE_COLLECTIONS.users, uid),
        { ...seed.user, uid, email: authUser.email || seed.user.email },
        { merge: true }
      ),
      ...seed.hosts.map((h) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, h.id), { ...h, ownerUid: uid }, { merge: true })
      ),
      ...seed.hosts.slice(0, 4).map((r) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.rooms, r.id), { ...r, ownerUid: uid }, { merge: true })
      ),
      ...seed.agencies.map((a) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.agencies, a.id), { ...a, ownerUid: uid }, { merge: true })
      ),
      ...seed.coinSellers.map((s) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.coinSellers, s.id), s, { merge: true })
      ),
      ...seed.gifts.map((g) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.gifts, g.id), g, { merge: true })
      ),
      ...seed.coinPackages.map((p) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.coinPackages, p.id), p, { merge: true })
      ),
      ...seed.transactions.map((t) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.transactions, t.id), { ...t, userId: uid }, { merge: true })
      ),
      ...seed.banners.map((b) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.banners, b.id), b, { merge: true })
      ),
      ...seed.reports.map((rep) =>
        setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.reports, rep.id), { ...rep, reporterUid: uid }, { merge: true })
      ),
    ]);
    return {
      seeded: true,
      message: `Seeded all 10 collections into ${firebaseConfig.projectId}!`,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "seedAllFirestoreCollections");
  }
}
