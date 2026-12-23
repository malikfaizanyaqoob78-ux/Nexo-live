const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { RtcTokenBuilder, RtcRole } = require("agora-token");

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*" }));
app.use(express.json());

const PORT = Number(process.env.PORT) || 3001;
const AGORA_APP_ID = process.env.AGORA_APP_ID || "";
const AGORA_APP_CERTIFICATE = process.env.AGORA_APP_CERTIFICATE || "";

function buildAgoraToken({ channel, uid, role, expireSeconds = 3600 }) {
  if (!AGORA_APP_ID || !AGORA_APP_CERTIFICATE) {
    throw new Error("Missing AGORA_APP_ID or AGORA_APP_CERTIFICATE environment variables.");
  }
  const cleanChannel = String(channel || "").trim();
  if (!cleanChannel || cleanChannel.length > 64) {
    throw new Error("Invalid channel name.");
  }
  const numericUid = Number(uid) || 0;
  const rtcRole =
    String(role).toLowerCase() === "subscriber" ? RtcRole.SUBSCRIBER : RtcRole.PUBLISHER;

  const now = Math.floor(Date.now() / 1000);
  const privilegeExpireTs = now + Math.min(Math.max(Number(expireSeconds) || 3600, 60), 86400);

  return RtcTokenBuilder.buildTokenWithUid(
    AGORA_APP_ID,
    AGORA_APP_CERTIFICATE,
    cleanChannel,
    numericUid,
    rtcRole,
    privilegeExpireTs,
    privilegeExpireTs
  );
}

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "nexo-live-agora-token-server",
    agoraConfigured: Boolean(AGORA_APP_ID && AGORA_APP_CERTIFICATE),
  });
});

// GET /rtc-token?channel=nexo_devon_lane&uid=12345&role=publisher
app.get("/rtc-token", (req, res) => {
  try {
    const token = buildAgoraToken({
      channel: req.query.channel,
      uid: req.query.uid,
      role: req.query.role || "publisher",
      expireSeconds: req.query.expireSeconds,
    });
    res.set("Cache-Control", "no-store");
    res.json({
      token,
      channel: String(req.query.channel).trim(),
      uid: Number(req.query.uid) || 0,
      role: req.query.role || "publisher",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/token  { channel, uid, role, expireSeconds }
app.post("/api/token", (req, res) => {
  try {
    const token = buildAgoraToken(req.body || {});
    res.set("Cache-Control", "no-store");
    res.json({
      token,
      channel: String(req.body.channel).trim(),
      uid: Number(req.body.uid) || 0,
      role: req.body.role || "publisher",
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`NEXO Live Agora Token Server listening on port ${PORT}`);
});
