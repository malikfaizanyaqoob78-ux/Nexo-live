import { useState } from "react";
import { ChevronLeft, Check, Mail, Sparkles, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { formatAuthError, loginWithGoogle, registerWithEmail, resetPassword } from "../services/firebaseService";
import type { UserProfile } from "../types/app";

interface GoogleLoginScreenProps {
  onSuccess: (profile: Partial<UserProfile>) => void;
  onToast: (msg: string) => void;
}

export function GoogleLoginScreen({ onSuccess, onToast }: GoogleLoginScreenProps) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await loginWithGoogle();
      onToast(`Welcome, ${res.name}!`);
      onSuccess(res.profile);
    } catch (err) {
      const msg = formatAuthError(err);
      setErrorMsg(msg);
      onToast("Google sign-in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="nexo-bg-main relative h-full w-full flex flex-col items-center justify-between text-white overflow-hidden px-6 py-10">
      {/* Decorative purple/pink glow orbs */}
      <div className="absolute -top-24 -right-16 w-64 h-64 rounded-full bg-[#FF2E93]/35 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#7B2CBF]/45 blur-3xl pointer-events-none" />

      {/* Top badge */}
      <div className="relative z-10 w-full flex items-center justify-center">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold tracking-wide text-pink-100 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Live Video · Voice Parties · Gifts
        </span>
      </div>

      {/* Center Brand Hero */}
      <div className="relative z-10 flex flex-col items-center text-center my-auto">
        <div className="w-28 h-28 rounded-[30px] overflow-hidden border border-pink-300/45 shadow-[0_18px_55px_rgba(255,46,147,0.5)] mb-5">
          <img
            src="/assets/aistudio/NEXO_Live______67c03e9d.webp"
            alt="NEXO Live Logo"
            className="w-full h-full object-cover scale-[1.18]"
          />
        </div>

        <h1 className="text-[36px] font-extrabold tracking-tight leading-none mb-2">
          NEXO <span className="text-[#FF5CA8]">Live</span>
        </h1>
        <p className="text-[13px] text-white/80 max-w-[260px] leading-relaxed">
          Sign in with your Gmail account to go live, join voice party rooms, and connect worldwide.
        </p>

        {/* Feature highlights */}
        <div className="mt-7 w-full max-w-[290px] grid grid-cols-3 gap-2">
          {[
            { label: "Go Live", value: "HD RTC" },
            { label: "Party Rooms", value: "Voice" },
            { label: "Global", value: "24/7" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm py-2.5 px-2 text-center"
            >
              <div className="text-[13px] font-extrabold text-amber-200">{stat.value}</div>
              <div className="text-[10px] text-white/70 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Sign-In Actions */}
      <div className="relative z-10 w-full space-y-3">
        {errorMsg && (
          <div className="rounded-2xl bg-rose-950/75 border border-rose-400/50 p-3 flex items-start gap-2 text-left backdrop-blur-md">
            <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-rose-100 break-words">{errorMsg}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full h-[54px] rounded-full bg-white text-[#23123D] font-bold text-[14px] flex items-center justify-center gap-3 shadow-[0_14px_34px_rgba(0,0,0,0.35)] hover:bg-pink-50 active:scale-[0.985] transition-all cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin text-[#C2185B]" />
              Signing in with Google...
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                />
                <path
                  fill="#34A853"
                  d="M3.5 7.3l3.2 2.4C7.6 7.4 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 8.2 2.4 4.9 4.5 3.5 7.3z"
                />
                <path
                  fill="#FBBC05"
                  d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.8-5.6-4.2l-3.2 2.5c1.5 3.2 4.8 5.6 8.8 5.6z"
                />
                <path
                  fill="#4285F4"
                  d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.5c-.3 1.4-1.1 2.5-2.1 3.2l3 2.5c1.8-1.6 2.8-4.1 2.8-8z"
                />
              </svg>
              Continue with Google (Gmail)
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/65 pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
          <span>Secured by Firebase Authentication</span>
        </div>
      </div>
    </div>
  );
}

interface SignupScreenProps {
  user: UserProfile;
  onComplete: (updates: Partial<UserProfile>) => void;
  onBack?: () => void;
  onToast: (msg: string) => void;
}

const GENDERS: Array<{ value: UserProfile["gender"]; symbol: string; sub: string }> = [
  { value: "He/Him", symbol: "♂", sub: "Male" },
  { value: "She/Her", symbol: "♀", sub: "Female" },
  { value: "They/Them", symbol: "⚧", sub: "Other" },
];

const AGES = Array.from({ length: 48 }, (_, i) => i + 18); // 18..65

export function SignupScreen({ user, onComplete, onBack, onToast }: SignupScreenProps) {
  const [gender, setGender] = useState<UserProfile["gender"]>(user.gender);
  const [age, setAge] = useState<number>(user.age || 29);
  const [displayName, setDisplayName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState("");
  const [showAuthFields, setShowAuthFields] = useState(false);

  const visibleAges = [age - 2, age - 1, age, age + 1, age + 2].filter((a) => a >= 18 && a <= 65);

  const handleDone = async () => {
    try {
      if (showAuthFields && email && password.length >= 6) {
        const res = await registerWithEmail(email, password, displayName || "NEXO User");
        onComplete({
          name: displayName || res.name,
          email: res.email,
          gender,
          age,
          completedSignup: true,
        });
      } else {
        onComplete({
          name: displayName || user.name,
          gender,
          age,
          completedSignup: true,
        });
      }
      onToast("Profile saved!");
    } catch (err) {
      onToast(formatAuthError(err));
    }
  };

  const handleResetPassword = async () => {
    try {
      await resetPassword(email);
      onToast("Password reset email sent!");
    } catch (err) {
      onToast(formatAuthError(err));
    }
  };

  const handleGoogle = async () => {
    try {
      const res = await loginWithGoogle();
      setDisplayName(res.name);
      setEmail(res.email);
      onToast(res.mode === "firebase" ? "Signed in with Google" : "Demo Google sign-in ready");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Google sign-in failed");
    }
  };

  return (
    <div className="nexo-bg-main h-full flex flex-col text-white overflow-y-auto no-scrollbar px-5 py-5">
      {/* Optional back */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        {onBack ? (
          <button
            onClick={onBack}
            aria-label="Back"
            className="w-9 h-9 rounded-full bg-white/14 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <span className="text-sm font-extrabold">NEXO Live</span>
        )}
        <button
          onClick={() => setShowAuthFields((v) => !v)}
          className="text-[11px] font-semibold text-pink-200 underline underline-offset-2 cursor-pointer"
        >
          {showAuthFields ? "Hide account fields" : "Email / Google Auth"}
        </button>
      </div>

      {/* Greeting */}
      <div className="mb-5">
        <h1 className="text-[30px] font-extrabold tracking-tight leading-tight">Hi 👋</h1>
        <p className="text-[13px] text-white/75 mt-1 leading-relaxed">
          Complete your profile so we can connect you better.
        </p>
      </div>

      {/* Optional Firebase Email/Google fields */}
      {showAuthFields && (
        <div className="nexo-card-glass rounded-2xl p-3.5 mb-5 space-y-2.5 animate-fade-in">
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Display name"
            className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/15 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-[#FF5CA8]"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/15 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-[#FF5CA8]"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 chars)"
            className="w-full h-10 px-3.5 rounded-xl bg-white/12 border border-white/15 text-xs text-white placeholder:text-white/55 focus:outline-none focus:border-[#FF5CA8]"
          />
          <button
            type="button"
            onClick={handleGoogle}
            className="w-full h-10 rounded-xl bg-white/16 hover:bg-white/24 border border-white/20 text-xs font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <Mail className="w-3.5 h-3.5" />
            Continue with Google
          </button>
          <button
            type="button"
            onClick={handleResetPassword}
            className="w-full text-center text-[11px] font-semibold text-pink-200 underline underline-offset-2 cursor-pointer pt-0.5"
          >
            Forgot password? Send reset email
          </button>
        </div>
      )}

      {/* Gender select */}
      <div className="mb-6">
        <h2 className="text-[15px] font-bold text-white mb-3">Your gender</h2>
        <div className="grid grid-cols-3 gap-2.5">
          {GENDERS.map((g) => {
            const active = gender === g.value;
            return (
              <button
                key={g.value}
                onClick={() => setGender(g.value)}
                className={`relative rounded-2xl py-4 px-2 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer border ${
                  active
                    ? "bg-gradient-to-b from-[#FF2E93]/45 to-[#9C27B0]/45 border-[#FF5CA8] shadow-lg shadow-pink-900/40"
                    : "bg-white/10 border-white/15 hover:bg-white/15"
                }`}
              >
                {active && (
                  <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#FF2E93] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </span>
                )}
                <span className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center text-xl">
                  {g.symbol}
                </span>
                <span className="text-[12px] font-bold text-white">{g.value}</span>
                <span className="text-[10px] text-white/65">{g.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vertical Wheel Age Picker matching screenshot */}
      <div className="flex-1 flex flex-col justify-center mb-5">
        <h2 className="text-[15px] font-bold text-white mb-2">Your age</h2>
        <div className="relative py-2 select-none">
          <div className="flex flex-col items-center gap-1.5">
            {visibleAges.map((a) => {
              const dist = Math.abs(a - age);
              const isSelected = a === age;
              return (
                <button
                  key={a}
                  onClick={() => setAge(a)}
                  className={`w-full py-2 text-center transition-all cursor-pointer tabular-nums ${
                    isSelected
                      ? "text-[26px] font-extrabold text-white border-y border-white/30 bg-white/10 rounded-xl"
                      : dist === 1
                      ? "text-[19px] font-semibold text-white/55 hover:text-white/85"
                      : "text-[15px] font-medium text-white/30 hover:text-white/65"
                  }`}
                >
                  {a}
                </button>
              );
            })}
          </div>
          <input
            type="range"
            min={AGES[0]}
            max={AGES[AGES.length - 1]}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            aria-label="Age picker"
            className="w-full mt-3 accent-[#FF2E93] cursor-pointer"
          />
        </div>
      </div>

      {/* Bright pink Done button */}
      <button
        onClick={handleDone}
        className="nexo-pink-btn w-full h-[52px] rounded-full text-[15px] font-bold text-white cursor-pointer shrink-0"
      >
        Done
      </button>
    </div>
  );
}
