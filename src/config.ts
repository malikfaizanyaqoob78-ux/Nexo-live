/**
 * ============================================================================
 * NEXO LIVE — CENTRAL CONFIGURATION
 * Paste your own keys in the 3 clearly marked sections below.
 * While placeholder values remain, the app runs seamlessly in interactive
 * preview mode with instant local state and localStorage persistence.
 * ============================================================================
 */

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  1. >>> PASTE YOUR AGORA APP ID HERE <<<                                 ║
// ║  Get it from: https://console.agora.io -> Project Management -> App ID   ║
// ╚══════════════════════════════════════════════════════════════════════════╝
export const AGORA_APP_ID: string = "YOUR_AGORA_APP_ID"; // <-- PASTE AGORA APP ID HERE

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  2. >>> PASTE YOUR RAILWAY BACKEND URL HERE <<<                          ║
// ║  Deploy `/railway-backend` to https://railway.app and paste the public   ║
// ║  domain below (no trailing slash).                                       ║
// ║  Example: "https://nexo-agora-production.up.railway.app"                 ║
// ╚══════════════════════════════════════════════════════════════════════════╝
export const RAILWAY_SERVER_URL: string = "https://YOUR_RAILWAY_APP.up.railway.app"; // <-- PASTE RAILWAY URL HERE

// ╔══════════════════════════════════════════════════════════════════════════╗
// ║  3. >>> PASTE YOUR FIREBASE CONFIG HERE <<<                              ║
// ║  Get it from: Firebase Console -> Project Settings -> Your Apps (Web)    ║
// ║  Enable: Authentication, Firestore Database, and Storage                 ║
// ╚══════════════════════════════════════════════════════════════════════════╝
export const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",                         // <-- PASTE apiKey HERE
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",           // <-- PASTE authDomain HERE
  projectId: "YOUR_PROJECT_ID",                            // <-- PASTE projectId HERE
  storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",    // <-- PASTE storageBucket HERE
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",           // <-- PASTE messagingSenderId HERE
  appId: "YOUR_FIREBASE_APP_ID",                           // <-- PASTE appId HERE
};

// All 10 Firestore collections used with real-time onSnapshot listeners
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

export function isAgoraConfigured(): boolean {
  return Boolean(
    AGORA_APP_ID &&
      AGORA_APP_ID !== "YOUR_AGORA_APP_ID" &&
      AGORA_APP_ID.trim().length > 8
  );
}

export function isRailwayConfigured(): boolean {
  return Boolean(
    RAILWAY_SERVER_URL &&
      !RAILWAY_SERVER_URL.includes("YOUR_RAILWAY_APP") &&
      RAILWAY_SERVER_URL.startsWith("http")
  );
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY" &&
      firebaseConfig.projectId &&
      firebaseConfig.projectId !== "YOUR_PROJECT_ID"
  );
}
