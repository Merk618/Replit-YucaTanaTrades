import * as React from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail, ArrowLeft, AlertTriangle, ChevronRight, Lock,
  TrendingUp, BarChart2, Brain, ShieldCheck, Layers,
  CheckCircle2,
} from "lucide-react";
import { setSession, setDevSession } from "@/hooks/use-session";
import { FrontDoorBackground } from "@/components/front-door-background";
import { MeridianMark } from "@/components/meridian-mark";

const EASE = [0.22, 1, 0.36, 1] as const;
const DEV_BYPASS_ENABLED = import.meta.env.VITE_ENABLE_DEV_BYPASS === "true";

const FEATURES = [
  { icon: TrendingUp,  label: "Markets & ETFs",   desc: "15-min delayed · Yahoo Finance"       },
  { icon: Brain,       label: "AI Research Lab",  desc: "Thesis generation + deep analysis"    },
  { icon: BarChart2,   label: "Scanner Engine",   desc: "Momentum, breakouts, options flow"    },
  { icon: Layers,      label: "Portfolio & Risk", desc: "Multi-sleeve P&L, drawdown alerts"    },
  { icon: ShieldCheck, label: "Read-Only Safety", desc: "Zero live execution, always"          },
];

/* ── Meridian command core: pulsing core + 3 orbital rings ─────────────── */
function CommandCore({ size = 96 }: { size?: number }) {
  const s = size;
  return (
    <div className="relative" style={{ width: s, height: s }}>
      <style>{`
        @keyframes core-ring-cw   { from { transform: rotate(0deg); }  to { transform: rotate(360deg); }  }
        @keyframes core-ring-ccw  { from { transform: rotate(0deg); }  to { transform: rotate(-360deg); } }
        @keyframes core-pulse {
          0%, 100% { box-shadow: 0 0 24px rgba(20,184,166,0.45), 0 0 64px rgba(20,184,166,0.18); }
          50%       { box-shadow: 0 0 40px rgba(20,184,166,0.65), 0 0 110px rgba(20,184,166,0.28); }
        }
        @keyframes core-dot {
          0%, 100% { box-shadow: 0 0 4px currentColor; }
          50%       { box-shadow: 0 0 14px currentColor, 0 0 26px currentColor; }
        }
        @keyframes core-halo {
          0%   { transform: scale(0.85); opacity: 0.65; }
          100% { transform: scale(1.45); opacity: 0;    }
        }
      `}</style>

      {/* Expanding halos */}
      <div className="absolute inset-[10%] rounded-full border border-teal-400/25"
        style={{ animation: "core-halo 2.6s ease-out infinite" }} />
      <div className="absolute inset-[10%] rounded-full border border-teal-400/15"
        style={{ animation: "core-halo 2.6s ease-out 1.3s infinite" }} />

      {/* Ring 3 — outer, gold dot */}
      <div className="absolute inset-[-26%] rounded-full"
        style={{ border: "1px solid rgba(212,175,55,0.10)", animation: "core-ring-cw 26s linear infinite" }}>
        <span className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full"
          style={{ background: "#D4AF37", color: "#D4AF37", animation: "core-dot 3s ease-in-out infinite" }} />
      </div>
      {/* Ring 2 — mid, teal dot */}
      <div className="absolute inset-[-14%] rounded-full"
        style={{ border: "1px solid rgba(20,184,166,0.14)", animation: "core-ring-ccw 15s linear infinite" }}>
        <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
          style={{ background: "#14B8A6", color: "#14B8A6", animation: "core-dot 2s ease-in-out infinite" }} />
      </div>
      {/* Ring 1 — inner, cyan dot */}
      <div className="absolute inset-[-4%] rounded-full"
        style={{ border: "1px solid rgba(34,211,238,0.12)", animation: "core-ring-cw 9s linear infinite" }}>
        <span className="absolute bottom-0 right-[14%] w-1 h-1 rounded-full"
          style={{ background: "#22D3EE", color: "#22D3EE", animation: "core-dot 2.4s ease-in-out 0.6s infinite" }} />
      </div>

      {/* Core — signature Meridian instrument mark */}
      <div className="absolute inset-0 flex items-center justify-center">
        <MeridianMark size={s} />
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────────────────── */
export default function LoginPage() {
  const [mode, setMode] = React.useState<"choose" | "email">("choose");
  const [email, setEmail] = React.useState("");
  const [devState, setDevState] = React.useState<"hidden" | "activating">("hidden");
  const [, navigate] = useLocation();

  const tapRef = React.useRef({ count: 0, ts: 0 });
  const bypassTimer = React.useRef<number | null>(null);

  React.useEffect(() => () => {
    if (bypassTimer.current !== null) window.clearTimeout(bypassTimer.current);
  }, []);

  function handleBadgeTap() {
    if (!DEV_BYPASS_ENABLED) return;
    const now = Date.now();
    const r = tapRef.current;
    if (now - r.ts > 850) r.count = 1; else r.count += 1;
    r.ts = now;
    if (r.count >= 3) {
      r.count = 0;
      setDevState("activating");
      bypassTimer.current = window.setTimeout(() => {
        setDevSession();
        navigate("/welcome");
      }, 1600);
    }
  }

  function enterUser() {
    setSession();
    navigate("/welcome");
  }

  return (
    <div className="lg-root min-h-screen flex flex-col relative overflow-hidden"
      style={{ background: "hsl(222 26% 3%)", color: "#F8F8F8" }}>

      <style>{`
        @keyframes lg-shimmer {
          0%   { transform: translateX(-160%); }
          100% { transform: translateX(280%);  }
        }
        @keyframes lg-flash {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.35; }
        }
        @keyframes lg-spotlight {
          0%, 100% { opacity: 0.5; }
          50%       { opacity: 0.85; }
        }
        @media (prefers-reduced-motion: reduce) {
          .lg-root, .lg-root * { animation: none !important; }
        }
      `}</style>

      <FrontDoorBackground />

      {/* ── Layout ─────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex flex-col lg:flex-row min-h-screen">

        {/* LEFT — hero (desktop) */}
        <motion.div
          initial={{ opacity: 0, x: -36 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="hidden lg:flex flex-col justify-center px-16 xl:px-24 py-16 flex-1 max-w-[56%]"
        >
          <div className="mb-10"><CommandCore size={96} /></div>

          <div className="mb-3 flex items-center gap-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-teal-400/65">
              YucaTanaTrades
            </span>
            <span className="w-1 h-1 rounded-full bg-teal-400/30" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground/40">
              Meridian OS
            </span>
          </div>

          <h1 className="font-display font-bold text-5xl xl:text-[64px] leading-[1.03] tracking-tight mb-7">
            <span style={{
              background: "linear-gradient(135deg, #F8F8F8 0%, rgba(248,248,248,0.70) 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Where markets</span>
            <br />
            <span style={{
              background: "linear-gradient(135deg, #D4AF37 0%, #E8C96B 42%, #14B8A6 100%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>meet mastery.</span>
          </h1>

          <p className="text-[17px] text-muted-foreground/60 leading-relaxed mb-4 max-w-lg">
            Your personal AI command center for market research, risk, options, crypto,
            portfolio intelligence, and disciplined decision-making.
          </p>
          <p className="text-[14px] text-muted-foreground/40 leading-relaxed mb-9 max-w-md">
            Built for investors who want signal, context, and control before capital is put at risk.
          </p>

          <div className="space-y-3 mb-10">
            {FEATURES.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.08, ease: EASE }}
                className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(20,184,166,0.11)", border: "1px solid rgba(20,184,166,0.18)" }}>
                  <f.icon className="w-3.5 h-3.5 text-teal-400" strokeWidth={1.8} />
                </div>
                <div>
                  <span className="text-sm font-semibold text-foreground/85">{f.label}</span>
                  <span className="text-xs text-muted-foreground/40 ml-2">{f.desc}</span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl max-w-md"
            style={{ background: "rgba(20,184,166,0.05)", border: "1px solid rgba(20,184,166,0.11)" }}>
            <CheckCircle2 className="w-3.5 h-3.5 text-teal-400/70 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-muted-foreground/40 leading-relaxed">
              All data labeled by source and delay. No fake "LIVE" badges. AI never fabricates
              prices. Research &amp; education only — no live execution.
            </p>
          </div>
        </motion.div>

        {/* RIGHT — sign-in panel */}
        <div className="flex flex-col items-center justify-center flex-1 px-5 py-12 lg:py-0 lg:px-12 xl:px-16 relative">
          {/* Spotlight behind panel */}
          <div className="absolute w-[420px] h-[520px] rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(ellipse, rgba(20,184,166,0.055) 0%, transparent 65%)",
              filter: "blur(20px)",
              animation: "lg-spotlight 7s ease-in-out infinite",
            }} />

          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0,   filter: "blur(0px)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="w-full max-w-[350px] relative"
          >
            {/* Mobile brand block */}
            <div className="lg:hidden flex flex-col items-center text-center mb-7">
              <div className="mb-5"><CommandCore size={72} /></div>
              <h1 className="font-display font-bold text-2xl tracking-tight mb-1">
                <span style={{
                  background: "linear-gradient(135deg,#F8F8F8,rgba(248,248,248,0.72))",
                  WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                }}>YucaTanaTrades</span>
              </h1>
              <p className="font-mono text-[9px] text-muted-foreground/40 tracking-[0.28em] uppercase mb-3">Meridian OS</p>
              <p className="text-xs text-muted-foreground/45 leading-relaxed px-6 mb-1">
                Your personal AI command center for market research, risk, options,
                crypto, and portfolio intelligence.
              </p>
            </div>

            {/* Founder Beta badge — triple-tap dev target */}
            <div className="flex justify-center mb-5">
              <motion.button
                onClick={handleBadgeTap}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest select-none"
                style={{
                  background: "rgba(212,175,55,0.10)",
                  border: "1px solid rgba(212,175,55,0.24)",
                  color: "#D4AF37",
                  cursor: DEV_BYPASS_ENABLED ? "pointer" : "default",
                  boxShadow: "0 0 24px rgba(212,175,55,0.06)",
                }}
                whileTap={DEV_BYPASS_ENABLED ? { scale: 0.93 } : undefined}
                title={DEV_BYPASS_ENABLED ? "Triple-tap for dev preview access" : undefined}
              >
                <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#D4AF37" }} />
                Founder Beta · Private Access
              </motion.button>
            </div>

            {/* Dev activation flash */}
            <AnimatePresence>
              {devState === "activating" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="mb-4 rounded-xl px-4 py-3 text-center"
                  style={{ background: "rgba(20,184,166,0.10)", border: "1px solid rgba(20,184,166,0.28)" }}
                >
                  <p className="font-mono text-xs font-bold text-teal-400 tracking-wide"
                    style={{ animation: "lg-flash 0.55s ease-in-out infinite" }}>
                    ⚡ DEV PREVIEW ACCESS ENABLED
                  </p>
                  <p className="text-[10px] text-muted-foreground/40 mt-1">Entering Founder Dev Session…</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Terminal-chrome glass card */}
            <div className="rounded-2xl overflow-hidden relative"
              style={{
                background: "rgba(10,14,20,0.55)",
                border: "1px solid rgba(255,255,255,0.09)",
                backdropFilter: "blur(28px)",
                boxShadow: "0 24px 80px rgba(0,0,0,0.5), 0 0 0 1px rgba(20,184,166,0.04), 0 0 60px rgba(20,184,166,0.045)",
              }}>
              {/* Terminal title bar */}
              <div className="flex items-center gap-2 px-4 py-2.5"
                style={{ background: "rgba(255,255,255,0.025)", borderBottom: "1px solid rgba(255,255,255,0.055)" }}>
                <span className="w-2 h-2 rounded-full" style={{ background: "rgba(248,113,113,0.55)" }} />
                <span className="w-2 h-2 rounded-full" style={{ background: "rgba(251,191,36,0.55)" }} />
                <span className="w-2 h-2 rounded-full" style={{ background: "rgba(52,211,153,0.55)" }} />
                <span className="font-mono text-[9px] text-muted-foreground/35 uppercase tracking-[0.22em] ml-2">
                  meridian-os · auth
                </span>
                <span className="ml-auto font-mono text-[9px] text-teal-400/50 uppercase tracking-widest">
                  secure
                </span>
              </div>

              {/* Gold → teal accent line */}
              <div className="h-[2px]"
                style={{ background: "linear-gradient(90deg, transparent 0%, #D4AF37 28%, #14B8A6 72%, transparent 100%)" }} />

              {/* Shimmer */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
                <div className="absolute inset-y-0 w-1/2"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(20,184,166,0.028), transparent)", animation: "lg-shimmer 7s ease-in-out 1s infinite" }} />
              </div>

              <div className="relative p-5">
                <h2 className="font-display font-semibold text-[16px] text-foreground mb-0.5">
                  Sign in to your terminal
                </h2>
                <p className="font-mono text-[9px] text-muted-foreground/40 mb-5 tracking-[0.14em] uppercase">
                  Research Mode · Read-Only · No Live Execution
                </p>

                <AnimatePresence mode="wait">
                  {mode === "choose" ? (
                    <motion.div key="choose"
                      initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18, ease: EASE }}
                      className="space-y-2.5">

                      <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors hover:bg-white/[0.07]"
                        style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(248,248,248,0.85)" }}
                        title="Google OAuth — not yet configured">
                        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Continue with Google
                        <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-medium"
                          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(148,163,184,0.45)" }}>
                          Soon
                        </span>
                      </button>

                      <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors hover:bg-white/[0.07]"
                        style={{ background: "rgba(255,255,255,0.045)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(248,248,248,0.85)" }}
                        title="Apple SSO — not yet configured">
                        <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="white">
                          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                        </svg>
                        Continue with Apple
                        <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-medium"
                          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(148,163,184,0.45)" }}>
                          Soon
                        </span>
                      </button>

                      <div className="flex items-center gap-2.5 py-0.5">
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.065)" }} />
                        <span className="font-mono text-[9px] text-muted-foreground/25 uppercase tracking-widest">or</span>
                        <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.065)" }} />
                      </div>

                      <button onClick={() => setMode("email")}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:brightness-110"
                        style={{ background: "rgba(20,184,166,0.10)", border: "1px solid rgba(20,184,166,0.22)", color: "#14B8A6" }}>
                        <Mail className="w-4 h-4 flex-shrink-0" />
                        Continue with Email
                        <ChevronRight className="w-4 h-4 ml-auto" />
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div key="email"
                      initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.18, ease: EASE }}
                      className="space-y-3">
                      <button onClick={() => setMode("choose")}
                        className="flex items-center gap-1.5 text-xs text-muted-foreground/40 hover:text-muted-foreground/70 transition-colors mb-1">
                        <ArrowLeft className="w-3.5 h-3.5" /> Back
                      </button>
                      <div>
                        <label className="font-mono text-[9px] font-semibold text-muted-foreground/50 uppercase tracking-[0.18em] block mb-2">
                          Email address
                        </label>
                        <input type="email" placeholder="you@example.com"
                          value={email} onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl text-sm text-foreground bg-transparent placeholder:text-muted-foreground/20 outline-none transition-all"
                          style={{ border: "1px solid rgba(255,255,255,0.09)" }}
                          onFocus={(e) => { e.currentTarget.style.borderColor = "rgba(20,184,166,0.38)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(20,184,166,0.07)"; }}
                          onBlur={(e)  => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)";  e.currentTarget.style.boxShadow = "none"; }} />
                      </div>
                      <button
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all"
                        style={{
                          background: email.includes("@") ? "linear-gradient(135deg,#14B8A6,#0D9488)" : "rgba(255,255,255,0.03)",
                          color: email.includes("@") ? "#fff" : "rgba(148,163,184,0.3)",
                          border: email.includes("@") ? "none" : "1px solid rgba(255,255,255,0.06)",
                        }}
                        disabled={!email.includes("@")}
                        title="Email auth not yet configured">
                        <Lock className="w-4 h-4" />
                        Continue
                        <span className="text-[9px] opacity-50 ml-1">(not yet active)</span>
                      </button>
                      {DEV_BYPASS_ENABLED && (
                        <button onClick={enterUser}
                          className="w-full text-center text-[10px] text-muted-foreground/25 hover:text-muted-foreground/50 transition-colors py-1.5">
                          Enter terminal without auth (dev mode)
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Disclaimer */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
              className="mt-4 rounded-xl px-4 py-3 flex items-start gap-2.5"
              style={{ background: "rgba(245,158,11,0.04)", border: "1px solid rgba(245,158,11,0.10)" }}>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400/45 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-muted-foreground/32 leading-relaxed">
                Research and educational platform only. Not financial advice.
                All signals and AI outputs are for research purposes. No live trading. Read-only.
              </p>
            </motion.div>

            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}
              className="text-center font-mono text-[9px] text-muted-foreground/20 mt-4 tracking-[0.18em] uppercase">
              Meridian OS · Founder Beta · {new Date().getFullYear()}
            </motion.p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
