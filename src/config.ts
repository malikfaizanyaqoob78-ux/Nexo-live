/**
 * ============================================================================
 * NEXO LIVE — CENTRAL CLIENT CONFIGURATION
 * Firebase is CONNECTED to your project: nexo-live-22916.
 * LiveKit URL is CONNECTED (public WebSocket URL only).
 *
 * SECURITY: NEVER put LIVEKIT_API_KEY or LIVEKIT_API_SECRET in this file!
 * Paste them ONLY on the server in `.env` or your hosting Secrets panel.
 * See `/server.ts` and `/.env.example`.
 * ============================================================================
 */

// [1] CONNECTED: Your real Firebase project (nexo-live-22916)
export const firebaseConfig = {
  apiKey: "AIzaSyBjhw_vjPMdOxctWpxEmsInoCfzpZ2-OSY",
  authDomain: "nexo-live-22916.firebaseapp.com",
  projectId: "nexo-live-22916",
  storageBucket: "nexo-live-22916.firebasestorage.app",
  messagingSenderId: "723880267639",
  appId: "1:723880267639:web:a9e0c6cfd5b58a22a65b72",
  measurementId: "G-3LN4TJ2J3K",
};
export const FIRESTORE_DATABASE_ID: string = "(default)";

// [2] CONNECTED: LiveKit public WebSocket URL (server API key & secret stay on server only)
export const LIVEKIT_URL: string = "wss://nexo-live-02w274ms.livekit.cloud";

// [3] CONNECTED: Railway LiveKit Token Server URL
export const TOKEN_SERVER_URL: string = (
  import.meta.env.VITE_TOKEN_SERVER_URL || "https://nexo-live-production.up.railway.app"
).replace(/\/+$/, "");

// Bootstrapped admin email (also verified in firestore.rules)
export const BOOTSTRAP_ADMIN_EMAIL = "malikfaizanyaqoob78@gmail.com";

// All 10 Firestore collections (real-time onSnapshot listeners)
export const FIRESTORE_COLLECTIONS = {
  users: "users",
  hosts: "hosts",
  agencies: "agencies",
  coinSellers: "coin_sellers",
  gifts: "gifts",
  coinPackages: "coin_packages",
  transactions: "transactions",
  banners: "banners",
  reports: "reports",
  rooms: "rooms",
} as const;

export function isLiveKitConfigured(): boolean {
  return Boolean(LIVEKIT_URL && LIVEKIT_URL.startsWith("wss://"));
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY" &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  );
}
