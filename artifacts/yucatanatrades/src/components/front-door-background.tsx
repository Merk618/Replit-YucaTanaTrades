import * as React from "react";

/**
 * Cinematic front-door background used by /login and /welcome.
 * Layers: gradient base → dual market grids → canvas particles →
 * ambient orbs → data streams → scan lines → vignette.
 * Self-contained; not tied to app-tab particle themes.
 */

const DOT_COLORS = ["20,184,166", "212,175,55", "34,211,238", "247,231,180", "255,255,255"];
const GHOST_LABELS = [
  "SPY +0.34%", "BTC +2.41%", "NVDA +5.12%", "QQQ +0.61%", "ETH +1.73%",
  "SOL +4.21%", "GLD +0.18%", "MSFT +0.92%", "AMD +3.17%", "AAPL -0.82%",
  "TSLA -1.34%", "VIX -8.30%", "IWM +0.44%", "SUI +8.44%",
];
const LABEL_COLORS = ["20,184,166", "212,175,55", "34,211,238"];

type Dot = { x: number; y: number; vx: number; vy: number; r: number; o: number; c: string };
type Ghost = { x: number; y: number; vx: number; vy: number; text: string; o: number; c: string; size: number };

function rand(min: number, max: number) { return min + Math.random() * (max - min); }

function CanvasParticles() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      if (!canvas) return;
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    const isMobile = window.innerWidth < 768;
    const DOT_N = isMobile ? 26 : 44;
    const GHOST_N = isMobile ? 8 : 14;

    const dots: Dot[] = Array.from({ length: DOT_N }, () => ({
      x: rand(0, w), y: rand(0, h),
      vx: rand(-0.16, 0.16), vy: rand(-0.12, 0.12),
      r: rand(0.8, 2.2), o: rand(0.10, 0.30),
      c: DOT_COLORS[Math.floor(rand(0, DOT_COLORS.length))],
    }));

    const ghosts: Ghost[] = Array.from({ length: GHOST_N }, (_, i) => ({
      x: rand(0, w), y: rand(0, h),
      vx: rand(-0.10, 0.10), vy: rand(-0.08, -0.02),
      text: GHOST_LABELS[i % GHOST_LABELS.length],
      o: rand(0.05, 0.13),
      c: LABEL_COLORS[Math.floor(rand(0, LABEL_COLORS.length))],
      size: rand(9, 12),
    }));

    function tick() {
      ctx!.clearRect(0, 0, w, h);

      // Connection lines between close dots
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const dx = dots[i].x - dots[j].x, dy = dots[i].y - dots[j].y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 130 * 130) {
            const a = (1 - Math.sqrt(d2) / 130) * 0.07;
            ctx!.strokeStyle = `rgba(20,184,166,${a})`;
            ctx!.lineWidth = 0.5;
            ctx!.beginPath();
            ctx!.moveTo(dots[i].x, dots[i].y);
            ctx!.lineTo(dots[j].x, dots[j].y);
            ctx!.stroke();
          }
        }
      }

      // Dots
      for (const d of dots) {
        d.x += d.vx; d.y += d.vy;
        if (d.x < -10) d.x = w + 10; if (d.x > w + 10) d.x = -10;
        if (d.y < -10) d.y = h + 10; if (d.y > h + 10) d.y = -10;
        ctx!.fillStyle = `rgba(${d.c},${d.o})`;
        ctx!.beginPath();
        ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Ticker ghosts
      ctx!.font = "600 10px 'JetBrains Mono', monospace";
      for (const g of ghosts) {
        g.x += g.vx; g.y += g.vy;
        if (g.y < -20) { g.y = h + 20; g.x = rand(0, w); }
        if (g.x < -80) g.x = w + 40; if (g.x > w + 80) g.x = -40;
        ctx!.font = `600 ${g.size}px 'JetBrains Mono', monospace`;
        ctx!.fillStyle = `rgba(${g.c},${g.o})`;
        ctx!.fillText(g.text, g.x, g.y);
      }

      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

export function FrontDoorBackground() {
  return (
    <div className="fd-root absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .fd-root, .fd-root * { animation: none !important; }
        }
        @keyframes fd-grid-drift {
          from { transform: translateY(0); }
          to   { transform: translateY(52px); }
        }
        @keyframes fd-grid-deep {
          from { transform: perspective(600px) rotateX(58deg) translateY(0); }
          to   { transform: perspective(600px) rotateX(58deg) translateY(64px); }
        }
        @keyframes fd-orb {
          0%, 100% { opacity: var(--fd-o, 0.07); transform: scale(1) translate(0,0); }
          50%       { opacity: calc(var(--fd-o, 0.07) * 1.7); transform: scale(1.08) translate(8px,-10px); }
        }
        @keyframes fd-scan {
          0%   { top: -1%;  opacity: 0;    }
          6%   { opacity: 0.5;  }
          94%  { opacity: 0.3;  }
          100% { top: 101%; opacity: 0;    }
        }
        @keyframes fd-stream {
          0%   { stroke-dashoffset: 220; opacity: 0; }
          12%  { opacity: 0.5; }
          88%  { opacity: 0.25; }
          100% { stroke-dashoffset: 0; opacity: 0; }
        }
        @keyframes fd-aurora {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to   { transform: translate(-50%, -50%) rotate(360deg); }
        }
        @keyframes fd-grid-ceiling {
          from { transform: perspective(600px) rotateX(-58deg) translateY(0); }
          to   { transform: perspective(600px) rotateX(-58deg) translateY(-64px); }
        }
      `}</style>

      {/* Layer -1 — slow aurora sweep (rotating conic wash) */}
      <div className="absolute top-1/2 left-1/2 w-[170vmax] h-[170vmax]"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0%, rgba(20,184,166,0.045) 12%, transparent 26%, rgba(212,175,55,0.035) 48%, transparent 62%, rgba(34,211,238,0.03) 80%, transparent 100%)",
          filter: "blur(48px)",
          animation: "fd-aurora 90s linear infinite",
        }} />

      {/* Layer 0 — deep base lighting */}
      <div className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 60% at 50% 0%, hsl(190 60% 12% / 0.20) 0%, transparent 55%)," +
            "radial-gradient(ellipse 80% 70% at 85% 100%, hsl(43 55% 14% / 0.14) 0%, transparent 55%)," +
            "radial-gradient(ellipse 60% 60% at 10% 85%, hsl(220 70% 16% / 0.14) 0%, transparent 55%)",
        }} />

      {/* Layer 1 — fine drifting grid */}
      <div className="absolute inset-0 opacity-[0.030]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(20,184,166,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(20,184,166,0.55) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
          animation: "fd-grid-drift 26s linear infinite",
        }} />

      {/* Layer 1b — perspective floor grid (depth) */}
      <div className="absolute left-[-20%] right-[-20%] bottom-[-12%] h-[46%] opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(212,175,55,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(20,184,166,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          transformOrigin: "center bottom",
          animation: "fd-grid-deep 18s linear infinite",
          maskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)",
          WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)",
        }} />

      {/* Layer 1c — perspective ceiling grid (mirrors the floor for depth) */}
      <div className="absolute left-[-20%] right-[-20%] top-[-12%] h-[34%] opacity-[0.035]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(34,211,238,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(20,184,166,0.5) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          transformOrigin: "center top",
          animation: "fd-grid-ceiling 22s linear infinite",
          maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)",
          WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.85), transparent)",
        }} />

      {/* Layer 2 — canvas particle field with ticker ghosts */}
      <CanvasParticles />

      {/* Layer 3 — ambient orbs */}
      <div className="absolute top-[34%] left-[38%] -translate-x-1/2 -translate-y-1/2 w-[640px] h-[640px] rounded-full"
        style={{ background: "radial-gradient(circle, #14B8A6 0%, transparent 66%)", filter: "blur(30px)", animation: "fd-orb 10s ease-in-out infinite", ["--fd-o" as never]: "0.075" }} />
      <div className="absolute bottom-[-140px] right-[-100px] w-[520px] h-[520px] rounded-full"
        style={{ background: "radial-gradient(circle, #D4AF37 0%, transparent 68%)", filter: "blur(40px)", animation: "fd-orb 14s ease-in-out 3s infinite", ["--fd-o" as never]: "0.055" }} />
      <div className="absolute top-[-80px] left-[-60px] w-[340px] h-[340px] rounded-full"
        style={{ background: "radial-gradient(circle, #22D3EE 0%, transparent 68%)", filter: "blur(30px)", animation: "fd-orb 8s ease-in-out 1.5s infinite", ["--fd-o" as never]: "0.045" }} />

      {/* Layer 4 — diagonal data streams */}
      <svg className="absolute inset-0 w-full h-full" style={{ opacity: 0.22 }}>
        <defs>
          <linearGradient id="fdStream" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#14B8A6" stopOpacity="0" />
            <stop offset="50%"  stopColor="#22D3EE" stopOpacity="1" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[
          { x1: "2%",  y1: "18%", x2: "34%", y2: "52%", d: 0    },
          { x1: "58%", y1: "-4%", x2: "92%", y2: "28%", d: 1.6  },
          { x1: "-4%", y1: "58%", x2: "26%", y2: "94%", d: 3.0  },
          { x1: "68%", y1: "48%", x2: "104%",y2: "82%", d: 0.8  },
          { x1: "28%", y1: "2%",  x2: "56%", y2: "30%", d: 2.2  },
          { x1: "40%", y1: "62%", x2: "72%", y2: "98%", d: 4.1  },
        ].map((s, i) => (
          <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke="url(#fdStream)" strokeWidth="0.6"
            strokeDasharray="220" strokeDashoffset="220"
            style={{ animation: `fd-stream ${13 + i * 2.6}s ease-in-out ${s.d}s infinite` }} />
        ))}
      </svg>

      {/* Layer 5 — dual scan lines */}
      <div className="absolute left-0 right-0 h-[1px]"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(20,184,166,0.30) 35%, rgba(212,175,55,0.22) 65%, transparent 100%)",
          animation: "fd-scan 9s linear infinite",
        }} />
      <div className="absolute left-0 right-0 h-[1px]"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(34,211,238,0.18) 50%, transparent 100%)",
          animation: "fd-scan 13s linear 4.5s infinite",
        }} />

      {/* Layer 6 — vignette for cinematic depth */}
      <div className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 120% 100% at 50% 45%, transparent 55%, rgba(3,6,10,0.55) 100%)" }} />
    </div>
  );
}
