import type { CountryCode, PortraitStyle } from "../types/app";

interface FlagProps {
  code: CountryCode;
  className?: string;
}

export function CountryFlag({ code, className = "w-4 h-3 rounded-[2px]" }: FlagProps) {
  switch (code) {
    case "US":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="USA flag">
          <rect width="24" height="16" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12, 14].map((y) => (
            <rect key={y} y={y} width="24" height="1.25" fill={y % 2 === 0 ? "#B22234" : "#FFFFFF"} />
          ))}
          <rect width="10.5" height="8.5" fill="#3C3B6E" />
          {[2, 4.3, 6.6].map((y) =>
            [2, 4.5, 7, 9].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.55" fill="#FFFFFF" />)
          )}
        </svg>
      );
    case "GB":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="UK flag">
          <rect width="24" height="16" fill="#012169" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.6" />
          <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.6" />
        </svg>
      );
    case "IN":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="India flag">
          <rect width="24" height="5.33" fill="#FF9933" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#138808" />
          <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth="0.6" />
          <circle cx="12" cy="8" r="0.45" fill="#000080" />
        </svg>
      );
    case "SA":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="Saudi Arabia flag">
          <rect width="24" height="16" fill="#165D31" />
          <path d="M6 6.5h12M7 8.5h10" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M6.5 11h11l-1.2 1.2" stroke="#FFFFFF" strokeWidth="0.95" strokeLinecap="round" />
        </svg>
      );
    case "PH":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="Philippines flag">
          <rect width="24" height="8" fill="#0038A8" />
          <rect y="8" width="24" height="8" fill="#CE1126" />
          <polygon points="0,0 10.5,8 0,16" fill="#FFFFFF" />
          <circle cx="3.8" cy="8" r="1.6" fill="#FCD116" />
        </svg>
      );
    case "CO":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="Colombia flag">
          <rect width="24" height="8" fill="#FCD116" />
          <rect y="8" width="24" height="4" fill="#003893" />
          <rect y="12" width="24" height="4" fill="#CE1126" />
        </svg>
      );
    case "IR":
      return (
        <svg viewBox="0 0 24 16" className={`inline-block shrink-0 ${className}`} aria-label="Iran flag">
          <rect width="24" height="5.33" fill="#239F40" />
          <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
          <rect y="10.67" width="24" height="5.33" fill="#DA0000" />
          <circle cx="12" cy="8" r="1.5" fill="none" stroke="#DA0000" strokeWidth="0.7" />
        </svg>
      );
  }
}

interface HostPortraitProps {
  portrait: PortraitStyle;
  avatarUrl?: string;
  alt: string;
  className?: string;
  variant?: "card" | "circle";
}

export function HostPortrait({
  portrait,
  avatarUrl,
  alt,
  className = "w-full h-full",
  variant = "card",
}: HostPortraitProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`object-cover ${className}`}
      />
    );
  }

  const gradId = `p-${portrait.initials}-${portrait.bgFrom.replace("#", "")}-${variant}`;
  const isCircle = variant === "circle";

  return (
    <div className={`relative overflow-hidden select-none ${className}`}>
      <svg
        viewBox={isCircle ? "12 10 96 96" : "0 0 120 156"}
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-label={alt}
      >
        <defs>
          <linearGradient id={`${gradId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={portrait.bgFrom} />
            <stop offset="55%" stopColor={portrait.bgVia} />
            <stop offset="100%" stopColor={portrait.bgTo} />
          </linearGradient>
          <radialGradient id={`${gradId}-glow`} cx="75%" cy="18%" r="55%">
            <stop offset="0%" stopColor={portrait.accent} stopOpacity="0.48" />
            <stop offset="100%" stopColor={portrait.accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${gradId}-skin`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={portrait.skin} />
            <stop offset="100%" stopColor={portrait.skin} stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Studio backdrop with soft bokeh */}
        <rect x="0" y="0" width="120" height="156" fill={`url(#${gradId}-bg)`} />
        <rect x="0" y="0" width="120" height="156" fill={`url(#${gradId}-glow)`} />
        <circle cx="22" cy="30" r="18" fill="#FFFFFF" opacity="0.09" />
        <circle cx="102" cy="48" r="24" fill={portrait.accent} opacity="0.16" />
        <circle cx="18" cy="118" r="14" fill="#FFFFFF" opacity="0.06" />

        {/* Back hair / hijab drape */}
        {portrait.hairStyle === "long" && (
          <path
            d="M32 58 C30 30, 90 30, 88 58 L95 130 C82 140, 38 140, 25 130 Z"
            fill={portrait.hair}
          />
        )}
        {portrait.hairStyle === "wavy" && (
          <path
            d="M30 56 C28 24, 92 24, 90 56 C96 76, 89 96, 95 118 C80 128, 40 128, 25 118 C31 96, 24 76, 30 56 Z"
            fill={portrait.hair}
          />
        )}
        {portrait.hairStyle === "curly" && (
          <g fill={portrait.hair}>
            <circle cx="38" cy="54" r="18" />
            <circle cx="82" cy="54" r="18" />
            <circle cx="60" cy="38" r="22" />
            <circle cx="31" cy="76" r="15" />
            <circle cx="89" cy="76" r="15" />
            <circle cx="35" cy="96" r="13" />
            <circle cx="85" cy="96" r="13" />
          </g>
        )}
        {portrait.hairStyle === "bob" && (
          <path
            d="M32 58 C32 27, 88 27, 88 58 L91 96 C78 102, 42 102, 29 96 Z"
            fill={portrait.hair}
          />
        )}
        {portrait.hairStyle === "hijab" && (
          <path
            d="M28 62 C26 24, 94 24, 92 62 C98 92, 102 128, 96 156 L24 156 C18 128, 22 92, 28 62 Z"
            fill={portrait.outfit}
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
        )}

        {/* Shoulders & outfit */}
        <path
          d="M14 156 C18 122, 34 106, 60 106 C86 106, 102 122, 106 156 Z"
          fill={portrait.outfit}
        />
        <path
          d="M44 106 Q60 120 76 106"
          fill="none"
          stroke={portrait.accent}
          strokeWidth="2.5"
          opacity="0.7"
        />

        {/* Neck */}
        <rect x="51" y="84" width="18" height="28" rx="8" fill={portrait.skin} />
        <ellipse cx="60" cy="94" rx="11" ry="4" fill="#000000" opacity="0.1" />

        {/* Ears */}
        {portrait.hairStyle !== "hijab" && (
          <>
            <circle cx="37" cy="67" r="5" fill={portrait.skin} />
            <circle cx="83" cy="67" r="5" fill={portrait.skin} />
            {portrait.gender === "female" && (
              <>
                <circle cx="36" cy="72" r="2" fill={portrait.accent} />
                <circle cx="84" cy="72" r="2" fill={portrait.accent} />
              </>
            )}
          </>
        )}

        {/* Face shape */}
        <ellipse cx="60" cy="65" rx="22" ry="26" fill={`url(#${gradId}-skin)`} />

        {/* Soft blush */}
        <ellipse cx="47" cy="71" rx="5.5" ry="2.8" fill={portrait.lips} opacity="0.22" />
        <ellipse cx="73" cy="71" rx="5.5" ry="2.8" fill={portrait.lips} opacity="0.22" />

        {/* Beard (optional) */}
        {portrait.beard && (
          <path
            d="M40 72 C41 88, 50 93, 60 93 C70 93, 79 88, 80 72 C76 80, 68 83, 60 83 C52 83, 44 80, 40 72 Z"
            fill={portrait.hair}
            opacity="0.78"
          />
        )}

        {/* Front hair / bangs */}
        {portrait.hairStyle === "short" ? (
          <path
            d="M37 62 C36 33, 84 31, 83 62 C78 49, 68 45, 58 46 C49 47, 42 52, 37 62 Z"
            fill={portrait.hair}
          />
        ) : portrait.hairStyle === "hijab" ? (
          <path
            d="M38 64 C38 38, 82 38, 82 64 C78 45, 42 45, 38 64 Z"
            fill={portrait.hair}
          />
        ) : (
          <path
            d="M37 62 C38 33, 82 33, 83 62 C74 47, 63 44, 52 50 C45 53, 40 57, 37 62 Z"
            fill={portrait.hair}
          />
        )}

        {/* Eyebrows */}
        <path
          d="M45 57 Q51 54.5 55.5 57"
          stroke={portrait.hair}
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M64.5 57 Q69 54.5 75 57"
          stroke={portrait.hair}
          strokeWidth="1.9"
          strokeLinecap="round"
          fill="none"
        />

        {/* Eyes */}
        <ellipse cx="51" cy="63" rx="3.4" ry="2.6" fill="#FFFFFF" />
        <ellipse cx="69" cy="63" rx="3.4" ry="2.6" fill="#FFFFFF" />
        <circle cx="51.4" cy="63.1" r="2.0" fill="#2A1D1B" />
        <circle cx="69.4" cy="63.1" r="2.0" fill="#2A1D1B" />
        <circle cx="52.2" cy="62.2" r="0.7" fill="#FFFFFF" />
        <circle cx="70.2" cy="62.2" r="0.7" fill="#FFFFFF" />

        {/* Glasses (optional) */}
        {portrait.glasses && (
          <g fill="none" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.88">
            <rect x="44" y="58.5" width="13.5" height="9" rx="3" />
            <rect x="62.5" y="58.5" width="13.5" height="9" rx="3" />
            <path d="M57.5 63h5" />
          </g>
        )}

        {/* Nose */}
        <path
          d="M60 64 Q58.2 70 60.5 72 Q62.2 72.5 63 71"
          fill="none"
          stroke="#000000"
          strokeOpacity="0.18"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Smile / Lips */}
        <path
          d="M52.5 78 Q60 84 67.5 78 Q60 80.5 52.5 78 Z"
          fill={portrait.lips}
        />
        <path
          d="M54 78.2 Q60 79.8 66 78.2"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="0.8"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function PopularEventsBanner({
  onClick,
  title = "POPULAR EVENTS",
  subtitle,
}: {
  onClick: () => void;
  title?: string;
  subtitle?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="nexo-events-banner relative w-full h-[104px] rounded-2xl overflow-hidden flex flex-col items-center justify-center group active:scale-[0.985] transition-transform cursor-pointer shadow-lg shadow-pink-950/40"
    >
      {/* Decorative sparkling bokeh */}
      <span className="absolute left-6 top-5 w-2.5 h-2.5 rounded-full bg-amber-200/80 blur-[1px]" />
      <span className="absolute left-14 bottom-4 w-4 h-4 rounded-full bg-pink-300/45 blur-[2px]" />
      <span className="absolute right-8 top-4 w-5 h-5 rounded-full bg-amber-300/45 blur-[3px]" />
      <span className="absolute right-16 bottom-5 w-2.5 h-2.5 rounded-full bg-white/75 blur-[0.5px]" />
      <span className="absolute left-1/4 top-3 text-white/80 text-sm">✦</span>
      <span className="absolute right-1/4 bottom-3 text-amber-200/90 text-xs">✦</span>
      <span className="relative z-10 text-center px-4">
        <span
          className="block text-[21px] sm:text-[23px] font-bold tracking-[0.06em] text-white drop-shadow-[0_4px_14px_rgba(255,46,147,0.65)]"
          style={{ fontFamily: "var(--font-display)" }}
        >
          {title}
        </span>
        {subtitle && (
          <span className="block text-[10px] font-medium text-pink-100/90 mt-0.5 truncate max-w-[290px] mx-auto">
            {subtitle}
          </span>
        )}
      </span>
    </button>
  );
}
