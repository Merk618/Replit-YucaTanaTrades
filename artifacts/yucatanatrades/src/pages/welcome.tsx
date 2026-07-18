import * as React from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Crosshair, Radar, Briefcase,
  BarChart3, Coins, Brain, BookOpen,
  AlertTriangle, CheckCircle2, ChevronRight, TrendingUp,
  ShieldCheck, Zap, CandlestickChart,
} from "lucide-react";
import { FrontDoorBackground } from "@/components/front-door-background";
import { MeridianMark } from "@/components/meridian-mark";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ── Deep module definitions ────────────────────────────────────────────── */
const MODULES = [
  {
    num: "01",
    name: "Daily Intelligence Briefing",
    icon: LayoutDashboard,
    color: "#D4AF37",
    tagline: "Start every session with context, not chaos.",
    points: [
      "Market regime read — risk-on, risk-off, or mixed",
      "Top opportunities surfaced from your scanners",
      "Your watchlist movers ranked by significance",
      "Risk alerts on your portfolio before you trade",
      "Provider status — exactly what data is connected",
      "Next-step guidance for the session ahead",
    ],
  },
  {
    num: "02",
    name: "Ticker Intelligence",
    icon: Crosshair,
    color: "#22D3EE",
    tagline: "One click on any symbol opens a full dossier.",
    points: [
      "Price with source and freshness clearly labeled",
      "Technical setup — trend, levels, momentum state",
      "Catalysts and upcoming events for the name",
      "Options intelligence when a provider is connected",
      "AI thesis built only from real, labeled data",
      "Portfolio fit and risk summary for your book",
    ],
  },
  {
    num: "03",
    name: "Scanner Engine",
    icon: Radar,
    color: "#F59E0B",
    tagline: "Animated staged scans that show their work.",
    points: [
      "Momentum, breakout, dip-buy, and oversold scans",
      "Staged checks animate as each filter passes",
      "Confidence scores on every result",
      "\"Why it appeared\" reasoning per ticker",
      "Unusual volume and options flow scans",
      "Honest provider-needed states when data is missing",
    ],
  },
  {
    num: "04",
    name: "Portfolio & Risk Command",
    icon: Briefcase,
    color: "#22C55E",
    tagline: "Know what could go wrong before it does.",
    points: [
      "Multi-sleeve view — Roth IRA, Individual, Crypto",
      "Concentration and allocation breakdown",
      "Position sizing vs. your limits",
      "Drawdown awareness and exposure tracking",
      "Sector and theme exposure mapping",
      "\"What could go wrong\" framing on every position",
    ],
  },
  {
    num: "05",
    name: "Options Intelligence",
    icon: BarChart3,
    color: "#A855F7",
    tagline: "Flow, volatility, and positioning — decoded.",
    points: [
      "Unusual flow detection and sweep tracking",
      "IV rank and volatility context",
      "Open interest and volume/OI ratios",
      "Call/put pressure by strike and expiry",
      "Expiration risk windows flagged",
      "Clear provider-needed state until options data is wired",
    ],
  },
  {
    num: "06",
    name: "Crypto Command",
    icon: Coins,
    color: "#F97316",
    tagline: "Digital assets with the same discipline.",
    points: [
      "BTC, ETH, SOL, SUI market structure",
      "Your crypto watchlist with reference pricing",
      "Sentiment and momentum context",
      "Risk framing sized for crypto volatility",
      "CoinGecko reference data — labeled, never faked",
      "Provider transparency on every quote",
    ],
  },
  {
    num: "07",
    name: "AI Research Lab",
    icon: Brain,
    color: "#14B8A6",
    tagline: "Institutional-grade research, on your terms.",
    points: [
      "Configure your own AI providers — your keys, your control",
      "Research prompts tuned for market analysis",
      "Deep ticker analysis and report building",
      "Thesis generation grounded in real data",
      "Multi-model comparison when configured",
      "No fake AI output — unavailable means unavailable",
    ],
  },
  {
    num: "08",
    name: "Journal & Alerts",
    icon: BookOpen,
    color: "#E8C96B",
    tagline: "Your decisions, documented and reviewed.",
    points: [
      "Research notes and thesis tracking per trade",
      "Trade log with outcome and lesson capture",
      "Win-rate and P&L summary over time",
      "Price alerts and risk triggers",
      "Watchlist mover notifications",
      "Post-trade review workflow to compound skill",
    ],
  },
];

const HONESTY = [
  { icon: CheckCircle2,  color: "#22C55E", title: "Labeled data, always",     text: "Every quote shows its source and delay. Equities ~15 min via Yahoo Finance; crypto reference pricing via CoinGecko." },
  { icon: CheckCircle2,  color: "#22C55E", title: "No fabricated 'LIVE'",     text: "If data isn't real-time, we never pretend it is. No fake LIVE badges anywhere in the terminal." },
  { icon: CheckCircle2,  color: "#22C55E", title: "AI never invents prices",  text: "AI features build analysis only from real, labeled data. When a provider isn't connected, the module says so." },
  { icon: ShieldCheck,   color: "#14B8A6", title: "Read-only by design",      text: "All bots and modules operate READ-ONLY. Zero live trade execution — structurally, not just by policy." },
  { icon: AlertTriangle, color: "#F59E0B", title: "Provider-needed states",   text: "Options flow, real-time quotes, and advanced AI show exactly which provider is required to activate them." },
  { icon: AlertTriangle, color: "#F59E0B", title: "Research & education",     text: "Meridian OS is a research and education platform. Nothing here is financial advice." },
];

/* ── Section header (terminal style) ────────────────────────────────────── */
function SectionHeader({ index, label, title, sub }: { index: string; label: string; title: string; sub?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: EASE }}
      className="text-center mb-10"
    >
      <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] mb-3 text-teal-400/60">
        [ {index} ] {label}
      </p>
      <h2 className="font-display font-bold text-2xl md:text-4xl text-foreground tracking-tight">{title}</h2>
      {sub && <p className="text-muted-foreground/45 mt-3 text-sm md:text-base max-w-xl mx-auto leading-relaxed">{sub}</p>}
    </motion.div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function WelcomePage() {
  const [, navigate] = useLocation();
  const enterTerminal = () => navigate("/briefing");

  return (
    <div className="wl-root min-h-screen overflow-x-hidden relative"
      style={{ background: "hsl(222 26% 3%)", color: "#F8F8F8" }}>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .wl-root, .wl-root * { animation: none !important; }
        }
        @keyframes wl-halo {
          0%   { transform: scale(0.88); opacity: 0.7; }
          100% { transform: scale(1.35); opacity: 0;   }
        }
        @keyframes wl-ring-cw  { from { transform: rotate(0); } to { transform: rotate(360deg); } }
        @keyframes wl-ring-ccw { from { transform: rotate(0); } to { transform: rotate(-360deg); } }
        @keyframes wl-shimmer {
          0%   { transform: translateX(-180%); }
          100% { transform: translateX(300%);  }
        }
        @keyframes wl-glow {
          0%, 100% { box-shadow: 0 0 28px rgba(20,184,166,0.45), 0 0 70px rgba(20,184,166,0.15); }
          50%       { box-shadow: 0 0 44px rgba(20,184,166,0.65), 0 0 120px rgba(20,184,166,0.25); }
        }
      `}</style>

      <div className="fixed inset-0" style={{ zIndex: 0 }}>
        <FrontDoorBackground />
      </div>

      {/* ── Top bar ───────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex items-center justify-between px-5 md:px-8 py-4"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.045)", background: "rgba(5,8,12,0.4)", backdropFilter: "blur(12px)" }}>
        <div className="flex items-center gap-2.5">
          <MeridianMark size={28} />
          <span className="font-bold text-sm" style={{ color: "#14B8A6" }}>YucaTanaTrades</span>
          <span className="hidden sm:inline font-mono text-[9px] text-muted-foreground/35 uppercase tracking-[0.25em] ml-1">Meridian OS</span>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest"
          style={{ background: "rgba(212,175,55,0.10)", border: "1px solid rgba(212,175,55,0.22)", color: "#D4AF37" }}>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#D4AF37" }} />
          Founder Beta
        </div>
      </div>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-16 md:pt-20 pb-16">
        {/* Signature Meridian instrument mark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="relative mb-9"
        >
          <div className="absolute inset-0 rounded-full" style={{ border: "1px solid rgba(20,184,166,0.28)", animation: "wl-halo 2.4s ease-out infinite" }} />
          <div className="absolute inset-0 rounded-full" style={{ border: "1px solid rgba(20,184,166,0.16)", animation: "wl-halo 2.4s ease-out 1.2s infinite" }} />
          <MeridianMark size={116} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 26, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0,   filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="max-w-3xl"
        >
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.32em] mb-6 text-teal-400/70">
            Welcome to Meridian OS
          </p>
          <h1 className="font-display font-bold text-[40px] md:text-7xl tracking-tight leading-[1.04] mb-6">
            <span style={{
              background: "linear-gradient(135deg, #F8F8F8 0%, rgba(248,248,248,0.70) 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Where Markets</span>
            <br />
            <span style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #E8C96B 40%, #14B8A6 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Meet Mastery</span>
          </h1>
          <p className="text-base md:text-xl text-muted-foreground/60 leading-relaxed max-w-2xl mx-auto mb-4">
            Your personal market intelligence system. Meridian OS unifies your watchlist,
            your portfolio, your risk, and your research workflow into one premium command center.
          </p>
          <p className="text-sm md:text-base text-muted-foreground/40 leading-relaxed max-w-xl mx-auto mb-10">
            Built for investors who want signal, context, and control — before capital is put at risk.
          </p>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={enterTerminal}
            className="inline-flex items-center gap-3 px-9 py-4 rounded-2xl text-base font-bold cursor-pointer mb-4"
            style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #C49B28 50%, #14B8A6 100%)",
              color: "#08080A",
              boxShadow: "0 0 44px rgba(212,175,55,0.35), 0 0 90px rgba(20,184,166,0.15), 0 10px 28px rgba(0,0,0,0.45)",
            }}
          >
            <Zap className="w-5 h-5" />
            <span>Enter Meridian OS</span>
            <ChevronRight className="w-5 h-5" />
          </motion.button>

          <p className="font-mono text-[10px] text-muted-foreground/30 tracking-[0.16em] uppercase">
            Research · Education · Read-Only · No Live Execution
          </p>

          {/* Hero stat strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-12 max-w-2xl mx-auto">
            {[
              { v: "08",   k: "Intelligence modules" },
              { v: "06",   k: "Scanner engines"      },
              { v: "100%", k: "Read-only by design"  },
              { v: "0",    k: "Unlabeled data points" },
            ].map((s, i) => (
              <motion.div
                key={s.k}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.08, duration: 0.5, ease: EASE }}
                className="rounded-xl px-3 py-4"
                style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
              >
                <p className="font-mono font-bold text-xl md:text-2xl"
                  style={{
                    background: "linear-gradient(135deg,#F7E7B4,#D4AF37 55%,#14B8A6)",
                    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  }}>
                  {s.v}
                </p>
                <p className="text-[10px] text-muted-foreground/45 uppercase tracking-wider mt-1 leading-tight">{s.k}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── [00] Personal Market Command ─────────────────────────────────── */}
      <div className="relative z-10 px-6 py-16 max-w-4xl mx-auto">
        <SectionHeader
          index="00" label="Personal Market Command"
          title="One command center. Your entire market life."
          sub="Stop juggling six tabs and a spreadsheet. Meridian OS organizes your market context, your watchlists, your scans, your portfolio risk, and your research in a single disciplined workflow."
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { k: "Your Watchlist",  v: "Tracked names with thesis and freshness-labeled quotes" },
            { k: "Your Portfolio",  v: "Multi-sleeve P&L with risk framing on every position" },
            { k: "Your Research",   v: "AI-assisted analysis grounded in real, labeled data" },
          ].map((item, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.45, ease: EASE }}
              className="rounded-2xl p-5 text-center"
              style={{ background: "rgba(20,184,166,0.05)", border: "1px solid rgba(20,184,166,0.12)" }}>
              <p className="font-display font-bold text-base text-teal-400 mb-1.5">{item.k}</p>
              <p className="text-xs text-muted-foreground/50 leading-relaxed">{item.v}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Deep module sections ──────────────────────────────────────────── */}
      <div className="relative z-10 px-5 md:px-6 py-16 max-w-5xl mx-auto">
        <SectionHeader
          index="01–08" label="The Intelligence Suite"
          title="Eight systems working for you"
          sub="Every module is built around the same promise: real data, honest labels, and analysis you can interrogate — never black-box output."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULES.map((m, i) => (
            <motion.div
              key={m.name}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: (i % 2) * 0.08, duration: 0.5, ease: EASE }}
              className="rounded-2xl overflow-hidden relative group"
              style={{
                background: "rgba(10,14,20,0.5)",
                border: "1px solid rgba(255,255,255,0.06)",
                backdropFilter: "blur(16px)",
              }}
            >
              {/* Accent top line */}
              <div className="h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${m.color}90, transparent)` }} />

              <div className="p-5 md:p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${m.color}12`, border: `1px solid ${m.color}25`, boxShadow: `0 0 20px ${m.color}10` }}>
                    <m.icon className="w-5 h-5" style={{ color: m.color }} strokeWidth={1.7} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] mb-1" style={{ color: `${m.color}90` }}>
                      Module {m.num}
                    </p>
                    <h3 className="font-display font-bold text-lg text-foreground leading-tight">{m.name}</h3>
                    <p className="text-xs text-muted-foreground/50 mt-1 italic">{m.tagline}</p>
                  </div>
                </div>

                <ul className="space-y-2">
                  {m.points.map((p, j) => (
                    <li key={j} className="flex items-start gap-2.5">
                      <span className="font-mono text-[10px] mt-0.5 flex-shrink-0" style={{ color: `${m.color}70` }}>▸</span>
                      <span className="text-[13px] text-muted-foreground/60 leading-relaxed">{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── [0B] The Daily Loop ───────────────────────────────────────────── */}
      <div className="relative z-10 px-6 py-16 max-w-5xl mx-auto">
        <SectionHeader
          index="0B" label="The Daily Loop"
          title="A workflow that compounds discipline"
          sub="Meridian OS is built around one repeatable loop — the same sequence professionals run every session. Each step feeds the next, and the journal closes the circle."
        />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative">
          {[
            { step: "01", icon: LayoutDashboard,  color: "#D4AF37", title: "Brief",   text: "Read the regime, your movers, and your risk before anything else." },
            { step: "02", icon: CandlestickChart, color: "#22D3EE", title: "Chart & Scan", text: "Study the setup on the chart, then let the scanners surface candidates." },
            { step: "03", icon: Brain,            color: "#14B8A6", title: "Research", text: "Interrogate the thesis with AI grounded in real, labeled data." },
            { step: "04", icon: BookOpen,         color: "#E8C96B", title: "Journal",  text: "Log the decision, the outcome, and the lesson. Skill compounds here." },
          ].map((s, i) => (
            <motion.div
              key={s.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.09, duration: 0.5, ease: EASE }}
              className="relative rounded-2xl p-5"
              style={{ background: "rgba(10,14,20,0.5)", border: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(16px)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${s.color}12`, border: `1px solid ${s.color}28` }}>
                  <s.icon className="w-4.5 h-4.5" style={{ color: s.color, width: 18, height: 18 }} strokeWidth={1.7} />
                </div>
                <span className="font-mono text-[22px] font-bold" style={{ color: `${s.color}30` }}>{s.step}</span>
              </div>
              <p className="font-display font-bold text-base text-foreground mb-1.5">{s.title}</p>
              <p className="text-xs text-muted-foreground/50 leading-relaxed">{s.text}</p>
              {i < 3 && (
                <ChevronRight className="hidden md:block absolute top-1/2 -right-[13px] -translate-y-1/2 w-4 h-4 z-10"
                  style={{ color: "rgba(212,175,55,0.4)" }} />
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── [09] Data Honesty / Read-Only Safety ─────────────────────────── */}
      <div className="relative z-10 px-6 py-16"
        style={{ background: "linear-gradient(180deg, transparent 0%, rgba(20,184,166,0.04) 50%, transparent 100%)" }}>
        <div className="max-w-4xl mx-auto">
          <SectionHeader
            index="09" label="Data Honesty · Read-Only Safety"
            title="Honest by design. Safe by structure."
            sub="Most platforms blur the line between real and simulated. Meridian OS is built on the opposite principle — you always know exactly what you're looking at."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {HONESTY.map((h, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 2) * 0.07, duration: 0.4, ease: EASE }}
                className="rounded-xl p-4 flex items-start gap-3"
                style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.055)" }}>
                <h.icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: h.color }} />
                <div>
                  <p className="text-sm font-semibold text-foreground/85 mb-1">{h.title}</p>
                  <p className="text-xs text-muted-foreground/50 leading-relaxed">{h.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Final CTA ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 px-6 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: EASE }}
          className="max-w-2xl mx-auto rounded-3xl p-9 md:p-12 relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(212,175,55,0.08) 0%, rgba(20,184,166,0.05) 100%)",
            border: "1px solid rgba(212,175,55,0.20)",
            boxShadow: "0 0 80px rgba(212,175,55,0.06), 0 24px 60px rgba(0,0,0,0.4)",
          }}
        >
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
            <div className="absolute inset-y-0 w-2/3"
              style={{ background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.045), transparent)", animation: "wl-shimmer 5s ease-in-out infinite" }} />
          </div>
          <div className="relative z-10">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] mb-4" style={{ color: "rgba(212,175,55,0.65)" }}>
              Founder Beta · Private Access
            </p>
            <p className="font-display font-bold text-2xl md:text-4xl text-foreground mb-3 tracking-tight">
              Your terminal is ready.
            </p>
            <p className="text-muted-foreground/50 text-sm md:text-base mb-8 max-w-md mx-auto leading-relaxed">
              Your watchlist, your portfolio, your risk, your research —
              unified in one premium intelligence system. Enter when ready.
            </p>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={enterTerminal}
              className="inline-flex items-center gap-3 px-9 py-4 rounded-2xl text-base font-bold cursor-pointer"
              style={{
                background: "linear-gradient(135deg, #D4AF37 0%, #B8860B 100%)",
                color: "#08080A",
                boxShadow: "0 0 36px rgba(212,175,55,0.30), 0 8px 20px rgba(0,0,0,0.4)",
              }}
            >
              <TrendingUp className="w-5 h-5" />
              Enter Meridian OS
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 px-6 py-9 border-t text-center"
        style={{ borderColor: "rgba(255,255,255,0.045)" }}>
        <p className="text-[11px] text-muted-foreground/28 max-w-md mx-auto leading-relaxed">
          For research and educational purposes only. Not financial advice. All signals and AI
          outputs are research tools, not trade recommendations. No live trading. No live execution.
        </p>
        <p className="font-mono text-[9px] text-muted-foreground/18 mt-3 tracking-[0.2em] uppercase">
          Meridian OS · Founder Beta · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
