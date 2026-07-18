import * as React from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  Briefcase, TerminalSquare, Radar, ShieldAlert, Brain,
  BookOpen, BarChart3, Coins, Bell, TrendingUp,
  ChevronRight, Lock, CheckCircle, AlertTriangle, Zap,
} from "lucide-react";
import { setSession } from "@/hooks/use-session";

const EASE = [0.22, 1, 0.36, 1] as const;

const C = {
  gold:    "#D4AF37",
  teal:    "#14B8A6",
  emerald: "#22C55E",
  purple:  "#A855F7",
  orange:  "#F97316",
  amber:   "#F59E0B",
  silver:  "#94A3B8",
  cyan:    "#22D3EE",
} as const;

const MODULES = [
  { name: "Portfolio",  icon: Briefcase,     color: C.emerald, desc: "Multi-sleeve P&L, allocation, gain tracking"    },
  { name: "Research",   icon: TerminalSquare, color: C.gold,    desc: "AI-assisted thesis, catalysts, deep analysis"   },
  { name: "Scanner",    icon: Radar,          color: C.amber,   desc: "Momentum, breakouts, dip-buy, unusual volume"   },
  { name: "Options",    icon: BarChart3,      color: C.purple,  desc: "Flow intelligence, IV, put/call, unusual sweeps" },
  { name: "Crypto",     icon: Coins,          color: C.orange,  desc: "BTC, ETH, SOL, SUI — market regime & signals"   },
  { name: "Risk",       icon: ShieldAlert,    color: C.amber,   desc: "Drawdown alerts, concentration limits, sizing"   },
  { name: "AI Lab",     icon: Brain,          color: C.teal,    desc: "Multi-model thesis generation & comparison"      },
  { name: "Journal",    icon: BookOpen,       color: C.gold,    desc: "Trade log, lessons, win-rate tracking"           },
  { name: "Alerts",     icon: Bell,           color: C.silver,  desc: "Price alerts, risk triggers, catalyst pings"     },
];

const HONESTY_ITEMS = [
  { icon: CheckCircle,  color: C.emerald, text: "All quote labels show source and delay — no fake 'LIVE' labels" },
  { icon: CheckCircle,  color: C.emerald, text: "AI generates thesis from real data only — never fabricates prices" },
  { icon: CheckCircle,  color: C.emerald, text: "Unavailable features show exactly which provider is needed" },
  { icon: CheckCircle,  color: C.emerald, text: "All bots are READ-ONLY — no live trade execution" },
  { icon: AlertTriangle, color: C.amber, text: "Equities/ETFs: ~15 min delayed via Yahoo Finance" },
  { icon: AlertTriangle, color: C.amber, text: "Crypto: reference data via CoinGecko (not real-time)" },
];

const STATS = [
  { value: "9",      label: "Modules"       },
  { value: "AI",     label: "Research Lab"  },
  { value: "5",      label: "Live APIs"     },
  { value: "β",      label: "Founder Build" },
];

export default function Landing() {
  const [, navigate] = useLocation();

  function enterTerminal() {
    setSession();
    navigate("/briefing");
  }

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ background: "hsl(220 22% 3%)", color: "#F8F8F8" }}
    >
      <style>{`
        @keyframes orb-float {
          0%, 100% { transform: translateY(0) scale(1); }
          50%       { transform: translateY(-12px) scale(1.04); }
        }
        @keyframes grid-drift {
          from { transform: translateY(0); }
          to   { transform: translateY(60px); }
        }
        @keyframes shimmer-sweep {
          0%   { transform: translateX(-200%); }
          100% { transform: translateX(200%);  }
        }
        @keyframes scan-line {
          0%   { top: -2px; }
          100% { top: 100%; }
        }
        @keyframes terminal-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes data-scroll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
      `}</style>

      {/* ── Nav ───────────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{
          background: "hsl(220 22% 3% / 0.90)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(212,175,55,0.08)",
        }}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#14B8A6,#0D9488)", boxShadow: "0 0 16px rgba(20,184,166,0.4)" }}>
            <span className="text-white font-bold text-xs">M</span>
          </div>
          <div>
            <p className="font-bold text-sm tracking-tight" style={{ color: C.teal }}>YucaTanaTrades</p>
            <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest">Meridian OS</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full"
            style={{ background: `${C.gold}12`, border: `1px solid ${C.gold}25`, color: C.gold }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.gold }} />
            Founder Beta
          </span>
          <Link href="/login">
            <motion.button
              whileTap={{ scale: 0.96 }}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={{ background: `${C.teal}18`, border: `1px solid ${C.teal}30`, color: C.teal }}
            >
              Sign In
            </motion.button>
          </Link>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <div className="relative min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-16 overflow-hidden">
        {/* Ambient orbs */}
        <div className="absolute pointer-events-none" style={{ inset: 0, overflow: "hidden" }}>
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.07]"
            style={{ background: `radial-gradient(circle, ${C.teal} 0%, transparent 70%)`, animation: "orb-float 8s ease-in-out infinite" }} />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full opacity-[0.05]"
            style={{ background: `radial-gradient(circle, ${C.gold} 0%, transparent 70%)`, animation: "orb-float 11s ease-in-out infinite reverse" }} />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)`,
              backgroundSize: "40px 40px",
              animation: "grid-drift 20s linear infinite",
            }} />
          {/* Scan line */}
          <div className="absolute left-0 right-0 h-[1px] pointer-events-none"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${C.teal}30 50%, transparent 100%)`,
              animation: "scan-line 8s linear infinite",
            }} />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0,  filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: EASE }}
          className="relative z-10 text-center max-w-3xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, ease: EASE }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-8 text-xs font-bold uppercase tracking-widest"
            style={{ background: `${C.gold}12`, border: `1px solid ${C.gold}28`, color: C.gold }}
          >
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: C.gold }} />
            Founder Beta — Private Access
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, ease: EASE }}
            className="font-display font-bold text-5xl md:text-7xl tracking-tight leading-[1.05] mb-6"
          >
            <span style={{
              background: "linear-gradient(135deg, #F8F8F8 0%, rgba(248,248,248,0.7) 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              The AI-Powered
            </span>
            <br />
            <span style={{
              background: `linear-gradient(135deg, ${C.teal} 0%, ${C.cyan} 50%, ${C.teal} 100%)`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Trading Terminal
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, ease: EASE }}
            className="text-lg md:text-xl text-muted-foreground/60 leading-relaxed max-w-2xl mx-auto mb-10"
          >
            Meridian OS unifies real market data, AI research, portfolio risk, scanner signals,
            and trade intelligence into one premium command center — built for serious independent traders.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, ease: EASE }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={enterTerminal}
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-2xl text-base font-bold transition-all cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${C.teal} 0%, #0D9488 100%)`,
                color: "#fff",
                boxShadow: `0 0 32px ${C.teal}40, 0 4px 16px rgba(0,0,0,0.4)`,
              }}
            >
              <Zap className="w-5 h-5" />
              Open Terminal
            </motion.button>
            <Link href="/login">
              <motion.button
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl text-base font-semibold transition-all"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(248,248,248,0.85)" }}
              >
                Sign In
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </motion.div>

          {/* Social proof */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-[11px] text-muted-foreground/35 mt-6"
          >
            Research · Education · Read-Only Mode · No Live Trade Execution
          </motion.p>
        </motion.div>
      </div>

      {/* ── Stats bar ─────────────────────────────────────────────────────── */}
      <div className="border-y" style={{ borderColor: "rgba(255,255,255,0.05)", background: "rgba(255,255,255,0.012)" }}>
        <div className="max-w-4xl mx-auto px-6 py-5 grid grid-cols-4 gap-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, ease: EASE }}
              className="text-center"
            >
              <p className="font-display font-bold text-2xl md:text-3xl mb-0.5"
                style={{ background: `linear-gradient(135deg, ${C.teal}, ${C.cyan})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {s.value}
              </p>
              <p className="text-[10px] text-muted-foreground/45 uppercase tracking-widest">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Module showcase ───────────────────────────────────────────────── */}
      <div className="px-6 py-20 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, ease: EASE }}
          className="text-center mb-12"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] mb-3" style={{ color: `${C.teal}80` }}>
            Platform Modules
          </p>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground tracking-tight">
            Everything in one command center
          </h2>
          <p className="text-muted-foreground/50 mt-3 text-base max-w-xl mx-auto">
            Nine integrated modules built around your trading workflow — from signal to thesis to risk.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {MODULES.map((m, i) => (
            <motion.div
              key={m.name}
              initial={{ opacity: 0, y: 16, filter: "blur(4px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.35, ease: EASE }}
              className="rounded-2xl p-4 group cursor-default transition-all duration-200"
              style={{ background: `${m.color}07`, border: `1px solid ${m.color}14` }}
              whileHover={{ borderColor: `${m.color}28`, background: `${m.color}10` } as never}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                style={{ background: `${m.color}15`, border: `1px solid ${m.color}22` }}>
                <m.icon className="w-4.5 h-4.5" style={{ color: m.color }} />
              </div>
              <p className="font-semibold text-sm text-foreground/90 mb-1">{m.name}</p>
              <p className="text-[11px] text-muted-foreground/50 leading-relaxed">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Data honesty section ──────────────────────────────────────────── */}
      <div
        className="px-6 py-20"
        style={{ background: "linear-gradient(180deg, transparent 0%, rgba(20,184,166,0.04) 50%, transparent 100%)" }}
      >
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: EASE }}
            className="text-center mb-10"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] mb-3" style={{ color: `${C.teal}80` }}>
              Data Integrity
            </p>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-foreground tracking-tight mb-3">
              Honest by design
            </h2>
            <p className="text-muted-foreground/50 text-base">
              No fake "LIVE" badges. No fabricated prices. Every data state is labeled exactly.
            </p>
          </motion.div>

          <div className="rounded-2xl overflow-hidden"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
            {HONESTY_ITEMS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, ease: EASE }}
                className="flex items-start gap-3 px-5 py-4 border-b last:border-0"
                style={{ borderColor: "rgba(255,255,255,0.04)" }}
              >
                <item.icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: item.color }} />
                <p className="text-sm text-muted-foreground/65 leading-relaxed">{item.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Founder Beta CTA ──────────────────────────────────────────────── */}
      <div className="px-6 py-20 max-w-2xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE }}
          className="rounded-3xl p-8 relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(212,175,55,0.08) 0%, rgba(20,184,166,0.05) 100%)",
            border: "1px solid rgba(212,175,55,0.20)",
            boxShadow: "0 0 60px rgba(212,175,55,0.06)",
          }}
        >
          {/* Shimmer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute inset-y-0 w-1/3"
              style={{
                background: "linear-gradient(90deg, transparent, rgba(212,175,55,0.05), transparent)",
                animation: "shimmer-sweep 4s ease-in-out infinite",
              }} />
          </div>

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
              style={{ background: `${C.gold}15`, border: `1px solid ${C.gold}30`, color: C.gold }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: C.gold }} />
              Founder Beta Access
            </span>

            <h3 className="font-display font-bold text-3xl text-foreground mb-3 tracking-tight">
              Private access. Premium features.
            </h3>
            <p className="text-muted-foreground/55 text-base mb-8 max-w-md mx-auto leading-relaxed">
              Founder Beta members get full terminal access, all modules, and early access to new features
              as the platform grows. Research and education mode only — no live trading.
            </p>

            <div className="flex items-center justify-center gap-4 flex-wrap">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={enterTerminal}
                className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-base font-bold cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${C.gold} 0%, #B8860B 100%)`,
                  color: "#0a0a0a",
                  boxShadow: `0 0 28px ${C.gold}30`,
                }}
              >
                <TrendingUp className="w-5 h-5" />
                Open Terminal
              </motion.button>
              <Link href="/login">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl text-base font-semibold"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(248,248,248,0.8)" }}
                >
                  <Lock className="w-4 h-4" />
                  Sign In
                </motion.button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Footer ────────────────────────────────────────────────────────── */}
      <footer className="px-6 py-10 border-t text-center" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg,#14B8A6,#0D9488)" }}>
            <span className="text-white font-bold text-[10px]">M</span>
          </div>
          <span className="font-bold text-sm" style={{ color: C.teal }}>YucaTanaTrades</span>
          <span className="text-muted-foreground/30 text-xs">·</span>
          <span className="text-xs text-muted-foreground/40">Meridian OS</span>
        </div>
        <p className="text-[11px] text-muted-foreground/30 max-w-md mx-auto leading-relaxed">
          For research and educational purposes only. Not financial advice.
          All signals and AI outputs are research tools, not trade recommendations.
        </p>
        <div className="flex items-center justify-center gap-4 mt-4">
          <button onClick={enterTerminal} className="text-xs text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors">Terminal</button>
          <Link href="/login" className="text-xs text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors">Sign In</Link>
          <button onClick={() => { setSession(); navigate("/settings"); }} className="text-xs text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors">Settings</button>
        </div>
      </footer>
    </div>
  );
}
