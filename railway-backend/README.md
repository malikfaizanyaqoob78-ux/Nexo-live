# NEXO Live — Railway Agora Token Backend

Complete Railway-ready Node.js Express server that generates real **Agora RTC tokens** using `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE`.

## Option A: Deploy via Railway CLI / Agent Setup (`https://railway.com/agents`)

Run these commands on **your local computer** (interactive browser login is required):

```bash
# 1. Set up Railway CLI, agent skills & MCP server
curl -fsSL agents.railway.com | sh

# 2. Authenticate with your Railway account
railway login

# 3. Enter this backend folder and link a new Railway project
cd railway-backend
railway init

# 4. Set your Agora secrets as Railway environment variables
railway variables --set "AGORA_APP_ID=your_agora_app_id"
railway variables --set "AGORA_APP_CERTIFICATE=your_agora_app_certificate"
railway variables --set "ALLOWED_ORIGIN=*"

# 5. Deploy & generate a public HTTPS domain
railway up
railway domain
```

## Option B: Deploy via GitHub on railway.app

1. Go to [Agora Console](https://console.agora.io), create a project in **Secured mode (APP ID + Token)**, and copy `AGORA_APP_ID` and `AGORA_APP_CERTIFICATE`.
2. Push this repo (or the `railway-backend` folder) to GitHub.
3. Visit [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**.
4. Set **Root Directory** to `railway-backend`.
5. Under **Variables**, add:
   - `AGORA_APP_ID`
   - `AGORA_APP_CERTIFICATE`
   - `ALLOWED_ORIGIN` = `*` (or your production app URL)
6. Go to **Settings → Networking → Generate Domain** and test `https://YOUR-RAILWAY-URL/health`.

## Connect to NEXO Live Frontend

Paste your generated Railway URL (no trailing slash) into `src/config.ts` line 22:

```ts
export const RAILWAY_SERVER_URL: string = "https://your-railway-app.up.railway.app";
```

And paste your Agora App ID into `src/config.ts` line 14:

```ts
export const AGORA_APP_ID: string = "your_agora_app_id";
```

## Endpoints

- `GET /health` — Health check (`agoraConfigured: true/false`)
- `GET /rtc-token?channel=ROOM_NAME&uid=12345&role=publisher|subscriber`
- `POST /api/token` — JSON body `{ channel, uid, role, expireSeconds }`
