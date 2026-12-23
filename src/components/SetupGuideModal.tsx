import { X, CheckCircle2, AlertCircle, Copy, Server, Flame, Radio } from "lucide-react";
import {
  isAgoraConfigured,
  isFirebaseConfigured,
  isRailwayConfigured,
} from "../config";

interface SetupGuideModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function SetupGuideModal({ open, onClose, onToast }: SetupGuideModalProps) {
  if (!open) return null;

  const agoraReady = isAgoraConfigured();
  const railwayReady = isRailwayConfigured();
  const firebaseReady = isFirebaseConfigured();

  const copySnippet = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onToast(`${label} copied`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-[440px] max-h-[86dvh] rounded-[28px] bg-gradient-to-b from-[#45137F] via-[#2C0E5E] to-[#1D0840] border border-white/20 text-white shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-white/12 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-extrabold">Agora, Railway &amp; Firebase Setup</h2>
            <p className="text-[11px] text-white/65">
              Edit <code className="text-pink-300">/src/config.ts</code> to go live
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close setup guide"
            className="w-8 h-8 rounded-full bg-white/12 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar p-5 space-y-4 text-xs">
          {/* Status rows */}
          <div className="space-y-2">
            {[
              { label: "Agora RTC App ID", ready: agoraReady, icon: <Radio className="w-4 h-4" /> },
              { label: "Railway Token Server URL", ready: railwayReady, icon: <Server className="w-4 h-4" /> },
              { label: "Firebase Config (5 Collections)", ready: firebaseReady, icon: <Flame className="w-4 h-4" /> },
            ].map((row) => (
              <div
                key={row.label}
                className="nexo-card-glass rounded-2xl px-3.5 py-2.5 flex items-center justify-between"
              >
                <span className="flex items-center gap-2 font-semibold">
                  {row.icon}
                  {row.label}
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                    row.ready ? "text-emerald-300" : "text-amber-300"
                  }`}
                >
                  {row.ready ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
                  {row.ready ? "Configured" : "Placeholder"}
                </span>
              </div>
            ))}
          </div>

          {/* Step 1: Railway */}
          <div className="rounded-2xl bg-black/25 border border-white/12 p-3.5 space-y-2">
            <h3 className="font-bold text-pink-200">1. Deploy Railway Backend (Agora Token Server)</h3>
            <ol className="list-decimal list-inside space-y-1 text-white/80 leading-relaxed">
              <li>Open <code className="text-white">/railway-backend</code> in this repo and push it to GitHub.</li>
              <li>Create a new project on Railway and select the <code className="text-white">railway-backend</code> root directory.</li>
              <li>Add environment variables: <code className="text-amber-200">AGORA_APP_ID</code> and <code className="text-amber-200">AGORA_APP_CERTIFICATE</code>.</li>
              <li>Generate a public domain in Railway Settings and paste it into <code className="text-pink-300">RAILWAY_SERVER_URL</code> in <code className="text-white">/src/config.ts</code>.</li>
            </ol>
            <button
              onClick={() =>
                copySnippet(
                  "AGORA_APP_ID=your_id\nAGORA_APP_CERTIFICATE=your_cert\nPORT=3001",
                  "Railway env vars"
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/14 hover:bg-white/22 text-[11px] font-semibold cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              Copy Railway .env template
            </button>
          </div>

          {/* Step 2: Agora */}
          <div className="rounded-2xl bg-black/25 border border-white/12 p-3.5 space-y-1.5">
            <h3 className="font-bold text-pink-200">2. Add Agora App ID</h3>
            <p className="text-white/80 leading-relaxed">
              Paste your Agora Console App ID into <code className="text-pink-300">AGORA_APP_ID</code> at the top of <code className="text-white">/src/config.ts</code>. Live video, voice rooms, and 1-on-1 video calls automatically switch from preview mode to real-time Agora RTC.
            </p>
          </div>

          {/* Step 3: Firebase */}
          <div className="rounded-2xl bg-black/25 border border-white/12 p-3.5 space-y-1.5">
            <h3 className="font-bold text-pink-200">3. Connect Firebase (Auth, Firestore &amp; Storage)</h3>
            <p className="text-white/80 leading-relaxed">
              Paste your web config into <code className="text-pink-300">firebaseConfig</code> inside <code className="text-white">/src/config.ts</code> (lines 30–37) and publish <code className="text-white">/firestore.rules</code>. Real-time <code className="text-amber-200">onSnapshot</code> listeners cover all 10 collections: <code className="text-amber-200">users, hosts, agencies, coin_sellers, gifts, coin_packages, transactions, banners, reports, rooms</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
