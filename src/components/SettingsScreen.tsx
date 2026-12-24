import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  UserCog,
  User,
  Globe,
  Bell,
  Shield,
  Ban,
  Trash2,
  Info,
  FileText,
  HelpCircle,
  UserX,
  LogOut,
  Copy,
  Check,
  Mail,
} from "lucide-react";
import type { AppScreen, RoomLanguage, UserProfile } from "../types/app";
import { HostPortrait } from "./AvatarArt";

export interface AppSettingsState {
  language: "English" | "Urdu" | "Saraiki";
  notifications: boolean;
  privacy: {
    showOnline: boolean;
    allowVideoCalls: boolean;
    showInNearby: boolean;
  };
  blockedUsers: Array<{ id: string; name: string }>;
}

interface SettingsScreenProps {
  user: UserProfile;
  settings: AppSettingsState;
  onUpdateSettings: (next: AppSettingsState) => void;
  onChangeRoomLanguage: (lang: RoomLanguage) => void;
  onClearCache: () => void;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
  onDeleteAccount: () => Promise<void>;
  onToast: (msg: string) => void;
}

type SettingsSubview =
  | "main"
  | "account"
  | "language"
  | "privacy"
  | "blocked"
  | "about"
  | "terms"
  | "help";

export function SettingsScreen({
  user,
  settings,
  onUpdateSettings,
  onChangeRoomLanguage,
  onClearCache,
  onNavigate,
  onLogout,
  onDeleteAccount,
  onToast,
}: SettingsScreenProps) {
  const [subview, setSubview] = useState<SettingsSubview>("main");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleBack = () => {
    if (subview !== "main") {
      setSubview("main");
    } else {
      onNavigate("profile");
    }
  };

  const titleMap: Record<SettingsSubview, string> = {
    main: "Settings",
    account: "My Account",
    language: "Language",
    privacy: "Privacy",
    blocked: "Blocked Users",
    about: "About NEXO Live",
    terms: "Terms & Privacy Policy",
    help: "Help & Support",
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAccount();
      setConfirmDeleteOpen(false);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Could not delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="nexo-bg-main relative h-full flex flex-col text-white overflow-hidden">
      {/* Header */}
      <header className="px-4 pt-4 pb-3 flex items-center gap-3 shrink-0 border-b border-white/10">
        <button
          type="button"
          onClick={handleBack}
          aria-label="Back"
          className="w-9 h-9 rounded-full bg-white/14 hover:bg-white/22 flex items-center justify-center cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-[17px] font-bold text-white truncate">{titleMap[subview]}</h1>
      </header>

      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 pb-8 space-y-3">
        {subview === "main" && (
          <>
            {/* Account Card */}
            <button
              type="button"
              onClick={() => setSubview("account")}
              className="w-full nexo-card-glass rounded-2xl p-3.5 flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#FF5CA8] shrink-0">
                <HostPortrait
                  portrait={user.portrait}
                  avatarUrl={user.photo || user.avatarUrl}
                  alt={user.name || "User"}
                  variant="circle"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-extrabold text-white truncate">
                  {user.name || "NEXO User"}
                </div>
                <div className="text-[11px] text-pink-200/80 truncate">
                  {user.email || "No email"}
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-white/50 shrink-0" />
            </button>

            {/* Account & Preferences */}
            <div className="nexo-card-glass rounded-2xl overflow-hidden divide-y divide-white/10">
              <SettingsRow
                icon={<UserCog className="w-4 h-4 text-pink-300" />}
                label="Edit Profile"
                onClick={() => onNavigate("signup")}
              />
              <SettingsRow
                icon={<User className="w-4 h-4 text-purple-200" />}
                label="My Account"
                sub={user.email}
                onClick={() => setSubview("account")}
              />
              <SettingsRow
                icon={<Globe className="w-4 h-4 text-sky-300" />}
                label="Language"
                value={settings.language}
                onClick={() => setSubview("language")}
              />
              <div className="px-3.5 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-[13px] font-semibold text-white">Notifications</span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.notifications}
                  onClick={() => {
                    const next = !settings.notifications;
                    onUpdateSettings({ ...settings, notifications: next });
                    onToast(next ? "Notifications enabled" : "Notifications turned off");
                  }}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                    settings.notifications ? "bg-[#FF2E93]" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      settings.notifications ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
              <SettingsRow
                icon={<Shield className="w-4 h-4 text-emerald-300" />}
                label="Privacy"
                onClick={() => setSubview("privacy")}
              />
              <SettingsRow
                icon={<Ban className="w-4 h-4 text-rose-300" />}
                label="Blocked Users"
                value={String(settings.blockedUsers.length)}
                onClick={() => setSubview("blocked")}
              />
              <SettingsRow
                icon={<Trash2 className="w-4 h-4 text-fuchsia-300" />}
                label="Clear Cache"
                onClick={onClearCache}
              />
            </div>

            {/* Info & Legal */}
            <div className="nexo-card-glass rounded-2xl overflow-hidden divide-y divide-white/10">
              <SettingsRow
                icon={<Info className="w-4 h-4 text-indigo-300" />}
                label="About NEXO Live"
                value="v1.0.0"
                onClick={() => setSubview("about")}
              />
              <SettingsRow
                icon={<FileText className="w-4 h-4 text-pink-200" />}
                label="Terms & Privacy Policy"
                onClick={() => setSubview("terms")}
              />
              <SettingsRow
                icon={<HelpCircle className="w-4 h-4 text-amber-200" />}
                label="Help & Support"
                onClick={() => setSubview("help")}
              />
              <SettingsRow
                icon={<UserX className="w-4 h-4 text-rose-400" />}
                label="Delete Account"
                danger
                onClick={() => setConfirmDeleteOpen(true)}
              />
            </div>

            {/* Red Logout Button at Bottom */}
            <div className="pt-2">
              <button
                type="button"
                onClick={onLogout}
                className="w-full h-12 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.985] transition-all text-[14px] font-extrabold text-white flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(220,38,38,0.4)] cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </>
        )}

        {subview === "account" && (
          <div className="space-y-3">
            <div className="nexo-card-glass rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#FF5CA8] shrink-0">
                  <HostPortrait
                    portrait={user.portrait}
                    avatarUrl={user.photo || user.avatarUrl}
                    alt={user.name || "User"}
                    variant="circle"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-extrabold truncate">{user.name || "NEXO User"}</div>
                  <div className="text-[11px] text-pink-200/80 truncate">{user.email}</div>
                </div>
              </div>

              <AccountField label="Full Name" value={user.name || "NEXO User"} />
              <AccountField label="Email (Gmail)" value={user.email || "Not set"} />
              <AccountField
                label="User ID"
                value={user.userId || user.uid || "N/A"}
                copyable
                onCopy={(val) => {
                  navigator.clipboard?.writeText(val).catch(() => {});
                  onToast("User ID copied");
                }}
              />
              {user.nexoId && (
                <AccountField
                  label="NEXO ID"
                  value={user.nexoId}
                  copyable
                  onCopy={(val) => {
                    navigator.clipboard?.writeText(val).catch(() => {});
                    onToast("NEXO ID copied");
                  }}
                />
              )}
            </div>
          </div>
        )}

        {subview === "language" && (
          <div className="nexo-card-glass rounded-2xl overflow-hidden divide-y divide-white/10">
            {(["English", "Urdu", "Saraiki"] as const).map((lang) => {
              const selected = settings.language === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ ...settings, language: lang });
                    onChangeRoomLanguage(lang);
                    onToast(`Language changed to ${lang}`);
                  }}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/10 cursor-pointer"
                >
                  <div>
                    <div className="text-[14px] font-bold text-white">{lang}</div>
                    <div className="text-[11px] text-white/60">
                      {lang === "English"
                        ? "Global English"
                        : lang === "Urdu"
                        ? "اردو"
                        : "سرائیکی"}
                    </div>
                  </div>
                  {selected && (
                    <span className="w-6 h-6 rounded-full bg-[#FF2E93] flex items-center justify-center">
                      <Check className="w-3.5 h-3.5 text-white" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {subview === "privacy" && (
          <div className="nexo-card-glass rounded-2xl overflow-hidden divide-y divide-white/10">
            <ToggleRow
              label="Show Online Status"
              sub="Let others see when you are active"
              checked={settings.privacy.showOnline}
              onChange={(v) =>
                onUpdateSettings({
                  ...settings,
                  privacy: { ...settings.privacy, showOnline: v },
                })
              }
            />
            <ToggleRow
              label="Allow Video Calls"
              sub="Receive 1-on-1 video call invites"
              checked={settings.privacy.allowVideoCalls}
              onChange={(v) =>
                onUpdateSettings({
                  ...settings,
                  privacy: { ...settings.privacy, allowVideoCalls: v },
                })
              }
            />
            <ToggleRow
              label="Show in Nearby"
              sub="Appear in the Nearby live discovery tab"
              checked={settings.privacy.showInNearby}
              onChange={(v) =>
                onUpdateSettings({
                  ...settings,
                  privacy: { ...settings.privacy, showInNearby: v },
                })
              }
            />
          </div>
        )}

        {subview === "blocked" && (
          <div className="nexo-card-glass rounded-2xl p-4">
            {settings.blockedUsers.length === 0 ? (
              <div className="py-10 text-center">
                <Ban className="w-9 h-9 text-white/35 mx-auto mb-2" />
                <div className="text-[13px] font-bold text-white/90">No blocked users</div>
                <p className="text-[11px] text-white/60 mt-1">
                  People you block will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/10">
                {settings.blockedUsers.map((bu) => (
                  <div key={bu.id} className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-semibold truncate">{bu.name}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSettings({
                          ...settings,
                          blockedUsers: settings.blockedUsers.filter((x) => x.id !== bu.id),
                        });
                        onToast(`Unblocked ${bu.name}`);
                      }}
                      className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-[11px] font-bold cursor-pointer"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {subview === "about" && (
          <div className="nexo-card-glass rounded-2xl p-5 text-center space-y-2.5">
            <div className="w-20 h-20 mx-auto rounded-[22px] overflow-hidden border border-pink-300/45 shadow-[0_10px_30px_rgba(255,46,147,0.4)]">
              <img
                src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
                alt="NEXO Live"
                className="w-full h-full object-cover scale-[1.18]"
              />
            </div>
            <h2 className="text-[20px] font-extrabold">NEXO Live</h2>
            <div className="text-[11px] font-semibold text-pink-200">Version 1.0.0</div>
            <p className="text-[12px] text-white/75 leading-relaxed pt-1">
              Live video streaming, real-time voice party rooms, virtual gifting, and global
              community discovery powered by Google authentication and live streaming rooms.
            </p>
          </div>
        )}

        {subview === "terms" && (
          <div className="nexo-card-glass rounded-2xl p-4 space-y-3 text-[12px] text-white/80 leading-relaxed">
            <div>
              <h3 className="text-[13px] font-bold text-white mb-1">Terms of Service</h3>
              <p>
                By using NEXO Live, you agree to keep live video and voice rooms respectful, avoid
                harassment or spam, and follow all applicable local laws.
              </p>
            </div>
            <div>
              <h3 className="text-[13px] font-bold text-white mb-1">Privacy Policy</h3>
              <p>
                We store only the account details needed to run your profile (name, email, photo,
                user ID, and device ID) securely in Firebase. You may delete your account anytime
                from Settings.
              </p>
            </div>
          </div>
        )}

        {subview === "help" && (
          <div className="space-y-3">
            <div className="nexo-card-glass rounded-2xl p-4 space-y-3">
              <h3 className="text-[13px] font-bold text-white">Help &amp; Support</h3>
              <p className="text-[12px] text-white/75 leading-relaxed">
                Need help with your account, coins, withdrawals, or live rooms? Contact our support
                team below.
              </p>
              <a
                href="mailto:support@nexolive.app"
                className="w-full h-11 rounded-full nexo-pink-btn text-xs font-bold text-white flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                support@nexolive.app
              </a>
            </div>
            <div className="nexo-card-glass rounded-2xl p-4 space-y-2 text-[11px] text-white/75">
              <div className="font-bold text-white text-[12px]">Quick Tips</div>
              <p>• Tap the pink center button in the bottom bar to start a live stream.</p>
              <p>• Use the floating Create Party button on Home to launch a voice or video party room.</p>
              <p>• Switch between English, Urdu, and Saraiki under Settings → Language.</p>
            </div>
          </div>
        )}
      </div>

      {/* Delete Account Confirmation Modal */}
      {confirmDeleteOpen && (
        <div className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="w-full rounded-3xl bg-gradient-to-b from-[#49148E] to-[#230749] border border-white/20 p-5 space-y-3 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/25 border border-rose-400/50 mx-auto flex items-center justify-center">
              <UserX className="w-6 h-6 text-rose-300" />
            </div>
            <h3 className="text-[16px] font-extrabold text-white">Delete Account?</h3>
            <p className="text-[12px] text-white/75 leading-relaxed">
              This will permanently remove your NEXO Live account data and sign you out. This
              action cannot be undone.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDeleteOpen(false)}
                className="h-11 rounded-full bg-white/14 hover:bg-white/22 text-xs font-bold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="h-11 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-xs font-extrabold text-white cursor-pointer disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsRow({
  icon,
  label,
  sub,
  value,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sub?: string;
  value?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-3.5 py-3 flex items-center gap-3 text-left hover:bg-white/10 active:bg-white/14 transition-colors cursor-pointer"
    >
      <span className="w-8 h-8 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <div
          className={`text-[13px] font-semibold truncate ${
            danger ? "text-rose-300" : "text-white"
          }`}
        >
          {label}
        </div>
        {sub && <div className="text-[10px] text-white/55 truncate">{sub}</div>}
      </div>
      {value && <span className="text-[11px] text-pink-200/80 font-medium shrink-0">{value}</span>}
      <ChevronRight className="w-4 h-4 text-white/45 shrink-0" />
    </button>
  );
}

function ToggleRow({
  label,
  sub,
  checked,
  onChange,
}: {
  label: string;
  sub: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="px-4 py-3.5 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-white">{label}</div>
        <div className="text-[10px] text-white/60">{sub}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
          checked ? "bg-[#FF2E93]" : "bg-white/20"
        }`}
      >
        <span
          className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

function AccountField({
  label,
  value,
  copyable,
  onCopy,
}: {
  label: string;
  value: string;
  copyable?: boolean;
  onCopy?: (val: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[10px] font-semibold text-white/55 uppercase tracking-wide">
          {label}
        </div>
        <div className="text-[12px] font-semibold text-white truncate mt-0.5">{value}</div>
      </div>
      {copyable && (
        <button
          type="button"
          onClick={() => onCopy?.(value)}
          className="px-2.5 py-1.5 rounded-xl bg-white/12 hover:bg-white/20 text-[10px] font-bold text-white inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Copy className="w-3 h-3" />
          Copy
        </button>
      )}
    </div>
  );
}
