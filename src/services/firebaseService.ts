/**
 * ============================================================================
 * FIREBASE SERVICE (Authentication, Firestore, Storage)
 * Paste your own Firebase keys inside `/src/config.ts` -> `firebaseConfig`.
 *
 * 10 Firestore Collections with real-time onSnapshot listeners:
 *   users, hosts, agencies, coin_sellers, gifts,
 *   coin_packages, transactions, banners, reports, rooms
 * ============================================================================
 */
import { initializeApp, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type Auth,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  limit,
  query,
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
  firebaseConfig,
  FIRESTORE_COLLECTIONS,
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

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

function ensureFirebase() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (!appInstance) {
    appInstance = initializeApp(firebaseConfig);
    authInstance = getAuth(appInstance);
    dbInstance = getFirestore(appInstance);
    storageInstance = getStorage(appInstance);
  }
  return {
    app: appInstance,
    auth: authInstance!,
    db: dbInstance!,
    storage: storageInstance!,
  };
}

export function getFirebaseStatus() {
  return {
    configured: isFirebaseConfigured(),
    collections: Object.values(FIRESTORE_COLLECTIONS),
  };
}

// ----------------------------------------------------------------------------
// AUTHENTICATION
// ----------------------------------------------------------------------------
export async function loginWithGoogle() {
  const fb = ensureFirebase();
  if (!fb) {
    return { mode: "demo" as const, email: "devon@nexolive.app", name: "Devon Lane" };
  }
  const provider = new GoogleAuthProvider();
  const res = await signInWithPopup(fb.auth, provider);
  return {
    mode: "firebase" as const,
    uid: res.user.uid,
    email: res.user.email || "",
    name: res.user.displayName || "NEXO User",
    photoURL: res.user.photoURL || undefined,
  };
}

export async function loginWithEmail(email: string, password: string) {
  const fb = ensureFirebase();
  if (!fb) {
    return { mode: "demo" as const, email, name: email.split("@")[0] || "NEXO User" };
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
    return { mode: "demo" as const, email, name };
  }
  const res = await createUserWithEmailAndPassword(fb.auth, email, password);
  return {
    mode: "firebase" as const,
    uid: res.user.uid,
    email: res.user.email || email,
    name,
  };
}

export async function signOutUser() {
  const fb = ensureFirebase();
  if (!fb) return;
  await firebaseSignOut(fb.auth);
}

// ----------------------------------------------------------------------------
// REAL-TIME onSnapshot LISTENERS FOR ALL 10 COLLECTIONS
// Changes in Firebase Console or Admin Panel appear instantly in the app.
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
    () => {
      // Ignore permission errors in unauthenticated preview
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

export const subscribeGifts = (cb: (items: GiftItem[]) => void) =>
  subscribeCollection<GiftItem>(FIRESTORE_COLLECTIONS.gifts, cb);

export const subscribeCoinPackages = (cb: (items: CoinPackage[]) => void) =>
  subscribeCollection<CoinPackage>(FIRESTORE_COLLECTIONS.coinPackages, cb, 20);

export const subscribeTransactions = (cb: (items: WalletTransaction[]) => void) =>
  subscribeCollection<WalletTransaction>(FIRESTORE_COLLECTIONS.transactions, cb, 50);

export const subscribeBanners = (cb: (items: BannerItem[]) => void) =>
  subscribeCollection<BannerItem>(FIRESTORE_COLLECTIONS.banners, cb, 10);

export const subscribeReports = (cb: (items: ReportItem[]) => void) =>
  subscribeCollection<ReportItem>(FIRESTORE_COLLECTIONS.reports, cb, 50);

// ----------------------------------------------------------------------------
// FIRESTORE CRUD HELPERS
// ----------------------------------------------------------------------------
export async function saveUserProfileToFirestore(user: UserProfile): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.users, user.uid), user, { merge: true });
}

export async function updateUserBalanceInFirestore(
  uid: string,
  coins: number,
  beans: number
): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await updateDoc(doc(fb.db, FIRESTORE_COLLECTIONS.users, uid), { coins, beans });
}

export async function fetchHostsFromFirestore(): Promise<HostItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.hosts), limit(50)));
  if (snap.empty) return null;
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HostItem, "id">) }));
}

export async function fetchAgenciesFromFirestore(): Promise<AgencyItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.agencies), limit(30)));
  if (snap.empty) return null;
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AgencyItem, "id">) }));
}

export async function fetchCoinSellersFromFirestore(): Promise<CoinSellerItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.coinSellers), limit(30)));
  if (snap.empty) return null;
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CoinSellerItem, "id">) }));
}

export async function fetchGiftsFromFirestore(): Promise<GiftItem[] | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const snap = await getDocs(query(collection(fb.db, FIRESTORE_COLLECTIONS.gifts), limit(50)));
  if (snap.empty) return null;
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GiftItem, "id">) }));
}

export async function createHostSessionInFirestore(host: HostItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, host.id), host, { merge: true });
}

export async function createPartyRoomInFirestore(room: HostItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.rooms, room.id), room, { merge: true });
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, room.id), room, { merge: true });
}

export async function deleteRoomInFirestore(roomId: string): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.rooms, roomId)).catch(() => {});
  await deleteDoc(doc(fb.db, FIRESTORE_COLLECTIONS.hosts, roomId)).catch(() => {});
}

export async function createAgencyInFirestore(agency: Omit<AgencyItem, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.agencies), agency);
  return created.id;
}

export async function createGiftInFirestore(gift: Omit<GiftItem, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.gifts), gift);
  return created.id;
}

export async function createCoinPackageInFirestore(pkg: Omit<CoinPackage, "id">): Promise<string | null> {
  const fb = ensureFirebase();
  if (!fb) return null;
  const created = await addDoc(collection(fb.db, FIRESTORE_COLLECTIONS.coinPackages), pkg);
  return created.id;
}

export async function saveTransactionInFirestore(tx: WalletTransaction): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.transactions, tx.id), tx, { merge: true });
}

export async function saveBannerInFirestore(banner: BannerItem): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await setDoc(doc(fb.db, FIRESTORE_COLLECTIONS.banners, banner.id), banner, { merge: true });
}

export async function updateReportStatusInFirestore(
  reportId: string,
  status: ReportItem["status"]
): Promise<void> {
  const fb = ensureFirebase();
  if (!fb) return;
  await updateDoc(doc(fb.db, FIRESTORE_COLLECTIONS.reports, reportId), { status });
}

// ----------------------------------------------------------------------------
// FIREBASE STORAGE HELPERS
// ----------------------------------------------------------------------------
export async function uploadUserAvatar(uid: string, file: File): Promise<string> {
  const fb = ensureFirebase();
  if (!fb) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
  const storageRef = ref(fb.storage, `avatars/${uid}/${Date.now()}_${file.name}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export async function uploadStreamCover(hostId: string, file: File): Promise<string> {
  const fb = ensureFirebase();
  if (!fb) {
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
