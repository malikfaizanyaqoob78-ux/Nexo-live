/**
 * ============================================================================
 * NEXO LIVE — SERVER ENTRY POINT (Express + Vite + LiveKit Token API)
 * ============================================================================
 * SECURITY RULE:
 *   LIVEKIT_API_KEY and LIVEKIT_API_SECRET live ONLY on this server (via .env
 *   or hosting Secrets/Environment Variables). They are NEVER bundled into the
 *   frontend React app (`src/`).
 *
 * >>> WHERE TO PASTE YOUR LIVEKIT CREDENTIALS (SERVER ONLY) <<<
 *   Option 1: Add them to `.env` in the project root (do NOT commit `.env`):
 *     LIVEKIT_URL="wss://nexo-live-02w274ms.livekit.cloud"
 *     LIVEKIT_API_KEY="YOUR_LIVEKIT_API_KEY"
 *     LIVEKIT_API_SECRET="YOUR_LIVEKIT_API_SECRET"
 *
 *   Option 2: Add them in your hosting dashboard -> Secrets / Environment Variables.
 * ============================================================================
 */
import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { AccessToken } from "livekit-server-sdk";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

// ============================================================================
// SERVER-ONLY LIVEKIT CONFIGURATION (read strictly from env vars / Secrets)
// ============================================================================
const LIVEKIT_URL = process.env.LIVEKIT_URL || "wss://nexo-live-02w274ms.livekit.cloud";
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || "";
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || "";

type AllowedRole = "host" | "viewer" | "guest" | "pk";

function isSafeId(val: unknown, maxLen = 128): val is string {
  return (
    typeof val === "string" &&
    val.trim().length > 0 &&
    val.trim().length <= maxLen &&
    /^[a-zA-Z0-9_\-:.]+$/.test(val.trim())
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  // Allow cross-origin token requests when deployed on Railway
  app.use("/api", (_req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
    if (_req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  // Public health check endpoint for Railway
  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "nexo-live-server",
      livekitConfigured: Boolean(LIVEKIT_API_KEY.trim() && LIVEKIT_API_SECRET.trim()),
    });
  });

  // Public status endpoint (NEVER exposes API key or secret)
  app.get("/api/livekit-status", (_req, res) => {
    res.json({
      configured: Boolean(LIVEKIT_API_KEY.trim() && LIVEKIT_API_SECRET.trim()),
      url: LIVEKIT_URL,
    });
  });

  // Server-side LiveKit JWT token generator
  app.post("/api/livekit-token", async (req, res) => {
    if (!LIVEKIT_API_KEY.trim() || !LIVEKIT_API_SECRET.trim()) {
      res.status(503).json({
        error:
          "LiveKit server credentials are missing. Set LIVEKIT_API_KEY and LIVEKIT_API_SECRET in server environment variables (.env or Secrets).",
      });
      return;
    }

    const { roomName, identity, name, role } = (req.body || {}) as {
      roomName?: unknown;
      identity?: unknown;
      name?: unknown;
      role?: unknown;
    };

    if (!isSafeId(roomName, 96)) {
      res.status(400).json({ error: "Invalid roomName." });
      return;
    }

    if (!isSafeId(identity, 128)) {
      res.status(400).json({ error: "Invalid participant identity." });
      return;
    }

    const safeRole: AllowedRole =
      role === "host" || role === "viewer" || role === "guest" || role === "pk"
        ? role
        : "viewer";

    const displayName =
      typeof name === "string" && name.trim().length > 0
        ? name.trim().slice(0, 80)
        : identity.trim();

    // Permissions per role:
    // - host / pk: publish camera + mic + data
    // - guest (voice party seat): publish mic + data (can also be upgraded to video if needed)
    // - viewer: subscribe only (watch & listen)
    const canPublish = safeRole === "host" || safeRole === "pk" || safeRole === "guest";
    const canPublishData = true;

    try {
      const token = new AccessToken(LIVEKIT_API_KEY.trim(), LIVEKIT_API_SECRET.trim(), {
        identity: identity.trim(),
        name: displayName,
        ttl: "4h",
        metadata: JSON.stringify({ role: safeRole }),
      });

      token.addGrant({
        roomJoin: true,
        room: roomName.trim(),
        canPublish,
        canSubscribe: true,
        canPublishData,
      });

      const jwt = await token.toJwt();
      res.json({
        token: jwt,
        url: LIVEKIT_URL,
        roomName: roomName.trim(),
        role: safeRole,
      });
    } catch (err) {
      console.error("Failed to create LiveKit token:", err);
      res.status(500).json({ error: "Failed to generate LiveKit token." });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distCandidates = [
      path.resolve(process.cwd(), "dist"),
      path.resolve(__dirname, "dist"),
      path.resolve(__dirname, "..", "dist"),
    ];
    const distDir = distCandidates.find((p) => fs.existsSync(p)) || distCandidates[0];
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    const lkReady = Boolean(LIVEKIT_API_KEY.trim() && LIVEKIT_API_SECRET.trim());
    console.log(
      `NEXO Live server listening on http://localhost:${PORT} (LiveKit keys: ${
        lkReady ? "configured" : "MISSING"
      })`
    );
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
  process.exit(1);
});
