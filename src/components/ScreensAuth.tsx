import { useState } from "react";
import { ChevronLeft, Check, Mail } from "lucide-react";
import { loginWithGoogle, registerWithEmail } from "../services/firebaseService";
import type { UserProfile } from "../types/app";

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
      onToast(err instanceof Error ? err.message : "Could not complete signup");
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
