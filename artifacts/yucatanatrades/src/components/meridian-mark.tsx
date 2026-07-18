import * as React from "react";

/**
 * MeridianMark — the signature YucaTanaTrades / Meridian OS brand asset.
 *
 * A precision-instrument mark: a chronometer bezel with engraved tick ring,
 * a meridian globe (longitude/latitude wire sphere), and a gold "M" monogram
 * whose final stroke rises into a trend arrow. Layered glow, specular
 * highlight, counter-rotating orbital dots.
 *
 * Pure SVG — no images, no extra deps. Honors prefers-reduced-motion.
 */

const MARK_STYLE = `
  @keyframes mm-bezel-spin  { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
  @keyframes mm-orbit-a     { from { transform: rotate(0deg); }   to { transform: rotate(360deg); } }
  @keyframes mm-orbit-b     { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
  @keyframes mm-core-pulse  { 0%,100% { opacity: 0.55; } 50% { opacity: 1; } }
  @keyframes mm-glow-breathe{ 0%,100% { opacity: 0.5; transform: scale(1); } 50% { opacity: 0.95; transform: scale(1.08); } }
  @keyframes mm-sweep       { 0% { transform: rotate(0deg); opacity: 0; } 8% { opacity: 0.5; } 20% { opacity: 0; } 100% { transform: rotate(360deg); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) {
    .mm-root * { animation: none !important; }
  }
`;

let styleInjected = false;
function useMarkStyle() {
  React.useEffect(() => {
    if (styleInjected) return;
    const el = document.createElement("style");
    el.setAttribute("data-meridian-mark", "true");
    el.textContent = MARK_STYLE;
    document.head.appendChild(el);
    styleInjected = true;
  }, []);
}

interface MeridianMarkProps {
  /** Rendered box size in px */
  size?: number;
  /** Disable all motion (also auto-disabled by prefers-reduced-motion) */
  animated?: boolean;
  className?: string;
}

export function MeridianMark({ size = 48, animated = true, className }: MeridianMarkProps) {
  useMarkStyle();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (name: string) => `mm-${name}-${uid}`;

  // 60-tick bezel ring, every 5th tick emphasized
  const ticks = React.useMemo(() => {
    const out: { x1: number; y1: number; x2: number; y2: number; major: boolean }[] = [];
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      const r0 = major ? 52.5 : 54.5;
      const r1 = 57;
      out.push({
        x1: 60 + Math.cos(a) * r0, y1: 60 + Math.sin(a) * r0,
        x2: 60 + Math.cos(a) * r1, y2: 60 + Math.sin(a) * r1,
        major,
      });
    }
    return out;
  }, []);

  return (
    <div
      className={`mm-root relative flex-shrink-0 ${className ?? ""}`}
      style={{ width: size, height: size }}
      aria-label="Meridian OS mark"
      role="img"
    >
      {/* Ambient breathing glow behind the mark */}
      <div
        className="absolute pointer-events-none rounded-full"
        style={{
          inset: `-${Math.round(size * 0.22)}px`,
          background:
            "radial-gradient(circle, rgba(20,184,166,0.30) 0%, rgba(212,175,55,0.12) 45%, transparent 72%)",
          animation: animated ? "mm-glow-breathe 4s ease-in-out infinite" : undefined,
        }}
      />

      <svg viewBox="0 0 120 120" width={size} height={size} className="relative block">
        <defs>
          <linearGradient id={g("gold")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F7E7B4" />
            <stop offset="45%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#8B6914" />
          </linearGradient>
          <linearGradient id={g("teal")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A5F3FC" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>
          <radialGradient id={g("face")} cx="38%" cy="32%" r="80%">
            <stop offset="0%" stopColor="hsl(200 45% 14%)" />
            <stop offset="55%" stopColor="hsl(215 40% 8%)" />
            <stop offset="100%" stopColor="hsl(225 35% 4%)" />
          </radialGradient>
          <linearGradient id={g("spec")} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="60%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
          <filter id={g("glow")} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.2" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── Instrument face ── */}
        <circle cx="60" cy="60" r="50" fill={`url(#${g("face")})`} />
        <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="1" />
        <circle cx="60" cy="60" r="46.5" fill="none" stroke="rgba(34,211,238,0.14)" strokeWidth="0.6" />

        {/* ── Rotating engraved bezel (tick ring) ── */}
        <g style={{ transformOrigin: "60px 60px", animation: animated ? "mm-bezel-spin 60s linear infinite" : undefined }}>
          {ticks.map((t, i) => (
            <line
              key={i}
              x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              stroke={t.major ? "rgba(212,175,55,0.85)" : "rgba(148,163,184,0.30)"}
              strokeWidth={t.major ? 1.4 : 0.7}
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* ── Meridian wire globe ── */}
        <g stroke={`url(#${g("teal")})`} fill="none" opacity="0.55">
          <ellipse cx="60" cy="60" rx="36" ry="36" strokeWidth="0.8" opacity="0.5" />
          <ellipse cx="60" cy="60" rx="16" ry="36" strokeWidth="0.7" />
          <ellipse cx="60" cy="60" rx="28" ry="36" strokeWidth="0.5" opacity="0.6" />
          <ellipse cx="60" cy="60" rx="36" ry="13" strokeWidth="0.6" opacity="0.7" />
          <ellipse cx="60" cy="60" rx="36" ry="26" strokeWidth="0.4" opacity="0.5" />
        </g>

        {/* Prime meridian — the signature vertical line */}
        <line
          x1="60" y1="24" x2="60" y2="96"
          stroke={`url(#${g("teal")})`} strokeWidth="1.6" strokeLinecap="round"
          filter={`url(#${g("glow")})`}
          style={{ animation: animated ? "mm-core-pulse 3.2s ease-in-out infinite" : undefined }}
        />
        <circle cx="60" cy="24" r="2.4" fill="#67E8F9" filter={`url(#${g("glow")})`} />

        {/* ── Gold "M" monogram → rising trend arrow ── */}
        <g filter={`url(#${g("glow")})`}>
          <path
            d="M 36 78 L 36 50 L 50 68 L 60 52 L 70 66 L 84 42"
            fill="none"
            stroke={`url(#${g("gold")})`}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Arrowhead on the rising final stroke */}
          <path d="M 84 42 L 74.5 43.5 M 84 42 L 82.8 51.5" fill="none" stroke="#F7E7B4" strokeWidth="4" strokeLinecap="round" />
          {/* Candle nodes at pivots */}
          <circle cx="36" cy="78" r="2.6" fill="#D4AF37" />
          <circle cx="50" cy="68" r="2.2" fill="#B8860B" />
          <circle cx="70" cy="66" r="2.2" fill="#B8860B" />
        </g>

        {/* ── Specular highlight (top-left reflection) ── */}
        <path
          d="M 22 46 A 42 42 0 0 1 58 18"
          fill="none"
          stroke={`url(#${g("spec")})`}
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* ── Radar sweep glint ── */}
        {animated && (
          <g style={{ transformOrigin: "60px 60px", animation: "mm-sweep 7s linear infinite" }}>
            <path d="M 60 60 L 60 12 A 48 48 0 0 1 78 15.5 Z" fill="rgba(103,232,249,0.10)" />
          </g>
        )}

        {/* ── Orbital dots (counter-rotating) ── */}
        <g style={{ transformOrigin: "60px 60px", animation: animated ? "mm-orbit-a 9s linear infinite" : undefined }}>
          <circle cx="60" cy="14" r="2.2" fill="#D4AF37" filter={`url(#${g("glow")})`} />
        </g>
        <g style={{ transformOrigin: "60px 60px", animation: animated ? "mm-orbit-b 13s linear infinite" : undefined }}>
          <circle cx="106" cy="60" r="1.8" fill="#22D3EE" filter={`url(#${g("glow")})`} />
          <circle cx="60" cy="106" r="1.4" fill="#14B8A6" opacity="0.85" />
        </g>
      </svg>
    </div>
  );
}

/** Full lockup: mark + wordmark. */
export function MeridianLockup({
  markSize = 40,
  className,
}: { markSize?: number; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className ?? ""}`}>
      <MeridianMark size={markSize} />
      <div className="leading-tight">
        <span
          className="font-display font-bold text-base tracking-tight block"
          style={{
            background: "linear-gradient(135deg, #F7E7B4 0%, #D4AF37 40%, #67E8F9 85%, #14B8A6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          YucaTanaTrades
        </span>
        <span className="text-[9px] text-muted-foreground/50 uppercase tracking-[0.22em] block">
          Meridian OS
        </span>
      </div>
    </div>
  );
}
