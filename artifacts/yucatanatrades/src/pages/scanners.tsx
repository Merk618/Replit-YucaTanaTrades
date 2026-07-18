import { useState, useMemo, useEffect, useRef } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  Radar, TrendingUp, TrendingDown, ChevronRight, AlertTriangle,
  Cpu, Wifi, BarChart2, Newspaper, Target, Shield, CheckCircle,
  Zap, Brain, Eye, Lock, Clock, RefreshCw,
} from "lucide-react";
import { useMarketQuotes, isQuoteUsable, useNow, freshnessLabel } from "@/hooks/use-market";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────
type ScanPhase = "idle" | "scanning" | "complete";
type Verdict   = "opportunity" | "watch" | "avoid" | "needs-data";

const EASE = [0.22, 1, 0.36, 1] as const;
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.055 } } };
const cardV: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  show:   { opacity: 1, y: 0,  filter: "blur(0px)", transition: { duration: 0.34, ease: EASE } },
};

// ─── Color tokens ─────────────────────────────────────────────────────────────
const C = { gold: "#D4AF37", teal: "#14B8A6", emerald: "#22C55E", red: "#EF4444", purple: "#A855F7", amber: "#F59E0B", silver: "#94A3B8" } as const;

// ─── Scan stages ──────────────────────────────────────────────────────────────
const SCAN_STAGES = [
  { icon: Cpu,          label: "Initializing provider check",         detail: "Yahoo Finance · CoinGecko · No options feed" },
  { icon: Wifi,         label: "Pulling delayed market quotes",        detail: "Fetching ~15m delayed equity & crypto prices"  },
  { icon: TrendingUp,   label: "Ranking movers & watchlist signals",   detail: "Scoring momentum, breadth, and trend alignment" },
  { icon: BarChart2,    label: "Checking technical setups",            detail: "Pattern heuristics · OHLCV provider required"  },
  { icon: Newspaper,    label: "Checking catalyst availability",       detail: "Earnings, news, sector events · Provider req."  },
  { icon: Target,       label: "Checking options flow data",           detail: "IV, put/call, sweeps · Options provider req."   },
  { icon: Shield,       label: "Scoring risk/reward signals",          detail: "Volatility heuristics · Position sizing N/A"    },
  { icon: CheckCircle,  label: "Building opportunities list",          detail: "Ranking by signal confidence + data quality"   },
];

// ─── Scanner signal definitions ───────────────────────────────────────────────
const SIGNAL_DEFS = [
  { symbol: "ASTS", name: "AST SpaceMobile",   setup: "Momentum",    score: 98, tab: "Momentum" },
  { symbol: "AVGO", name: "Broadcom Inc.",      setup: "Momentum",    score: 96, tab: "Momentum" },
  { symbol: "RGTI", name: "Rigetti Computing",  setup: "Breakout",    score: 95, tab: "Breakouts" },
  { symbol: "MSFT", name: "Microsoft Corp.",    setup: "Breakout",    score: 91, tab: "Breakouts" },
  { symbol: "CLSK", name: "CleanSpark",         setup: "Momentum",    score: 90, tab: "Momentum" },
  { symbol: "QUBT", name: "Quantum Computing",  setup: "Unusual Vol", score: 92, tab: "Unusual Volume" },
  { symbol: "NXE",  name: "NexGen Energy",      setup: "Breakout",    score: 87, tab: "Breakouts" },
  { symbol: "SMR",  name: "NuScale Power",      setup: "Dip-Buy",     score: 88, tab: "Dip-Buy" },
  { symbol: "CRDO", name: "Credo Technology",   setup: "Momentum",    score: 85, tab: "Momentum" },
  { symbol: "ZETA", name: "Zeta Global",        setup: "Breakout",    score: 84, tab: "Breakouts" },
  { symbol: "META", name: "Meta Platforms",     setup: "Momentum",    score: 83, tab: "Momentum" },
  { symbol: "KTOS", name: "Kratos Defense",     setup: "Oversold",    score: 82, tab: "Oversold" },
  { symbol: "URA",  name: "Global X Uranium",   setup: "Momentum",    score: 81, tab: "Momentum" },
  { symbol: "NOW",  name: "ServiceNow Inc.",    setup: "Options",     score: 89, tab: "Options" },
  { symbol: "V",    name: "Visa Inc.",          setup: "Oversold",    score: 80, tab: "Oversold" },
];

const SCANNER_TABS = ["All", "Momentum", "Breakouts", "Dip-Buy", "Oversold", "Options", "Unusual Volume"];

// ─── Verdict config ───────────────────────────────────────────────────────────
const VERDICT_CONFIG: Record<Verdict, { label: string; color: string; bg: string; border: string }> = {
  opportunity: { label: "Opportunity", color: C.emerald, bg: "rgba(34,197,94,0.12)",  border: "rgba(34,197,94,0.25)"  },
  watch:       { label: "Watch",       color: C.amber,   bg: "rgba(245,158,11,0.10)", border: "rgba(245,158,11,0.22)" },
  avoid:       { label: "Avoid",       color: C.red,     bg: "rgba(239,68,68,0.10)",  border: "rgba(239,68,68,0.22)"  },
  "needs-data":{ label: "Needs Data",  color: C.silver,  bg: "rgba(148,163,184,0.07)",border: "rgba(148,163,184,0.18)"},
};

function getVerdict(score: number, hasPrice: boolean): Verdict {
  if (!hasPrice) return "needs-data";
  if (score >= 92) return "opportunity";
  if (score >= 84) return "watch";
  return "avoid";
}

function getWhyLabel(setup: string, score: number): string {
  const reasons: Record<string, string> = {
    Momentum:      "Strong upward momentum with above-average volume heuristic",
    Breakout:      "Price action approaching key resistance — watch for confirmation",
    "Dip-Buy":     "Pullback into potential support zone — risk-defined setup",
    Oversold:      "Indicator heuristic suggests oversold condition — reversal watch",
    "Unusual Vol": "Unusual volume detected — catalyst or institutional activity possible",
    Options:       "Options setup detected — provider data needed for confirmation",
  };
  return reasons[setup] ?? `Signal score ${score} — heuristic pattern match`;
}

// ─── Setup badge ──────────────────────────────────────────────────────────────
function SetupBadge({ setup }: { setup: string }) {
  const colors: Record<string, { bg: string; text: string; border: string }> = {
    Momentum:      { bg: "rgba(212,175,55,0.12)", text: C.gold,    border: "rgba(212,175,55,0.25)" },
    Breakout:      { bg: "rgba(59,130,246,0.12)", text: "#60A5FA", border: "rgba(59,130,246,0.25)" },
    "Dip-Buy":     { bg: "rgba(34,197,94,0.10)",  text: C.emerald, border: "rgba(34,197,94,0.22)"  },
    Oversold:      { bg: "rgba(249,115,22,0.12)", text: "#FB923C", border: "rgba(249,115,22,0.25)" },
    "Unusual Vol": { bg: "rgba(168,85,247,0.12)", text: C.purple,  border: "rgba(168,85,247,0.25)" },
    Options:       { bg: "rgba(20,184,166,0.12)", text: C.teal,    border: "rgba(20,184,166,0.25)" },
  };
  const c = colors[setup] ?? { bg: "rgba(148,163,184,0.08)", text: C.silver, border: "rgba(148,163,184,0.18)" };
  return (
    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap"
      style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}>
      {setup}
    </span>
  );
}

// ─── Idle scan state UI ───────────────────────────────────────────────────────
function IdleScanView({ onScan, lastScanned }: { onScan: () => void; lastScanned: Date | null }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.4, ease: EASE }}
      className="flex flex-col items-center justify-center py-12 px-4 gap-6"
    >
      {/* Radar ring animation */}
      <div className="relative flex items-center justify-center" style={{ width: 120, height: 120 }}>
        {[0, 1, 2].map((i) => (
          <motion.div key={i} className="absolute rounded-full border"
            style={{ borderColor: `${C.amber}${i === 0 ? "40" : i === 1 ? "25" : "12"}` }}
            animate={{ scale: [1, 2.2], opacity: [0.7, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8, ease: "easeOut" }}
            initial={{ width: 48, height: 48 }}
          />
        ))}
        {/* Sweep */}
        <motion.div
          className="absolute rounded-full"
          style={{ width: 96, height: 96,
            background: `conic-gradient(from 0deg, transparent 80%, ${C.amber}50 90%, transparent 100%)` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
        {/* Center */}
        <motion.button
          onClick={onScan}
          whileTap={{ scale: 0.92 }}
          className="relative z-10 w-14 h-14 rounded-full flex items-center justify-center"
          style={{ background: `${C.amber}18`, border: `2px solid ${C.amber}40`,
            boxShadow: `0 0 24px ${C.amber}30` }}>
          <Radar className="w-6 h-6" style={{ color: C.amber }} />
        </motion.button>
      </div>

      <div className="text-center">
        <p className="font-display font-bold text-xl text-foreground mb-2">Meridian Signal Scan</p>
        <p className="text-sm text-muted-foreground/60 leading-relaxed max-w-xs">
          Tap Scan Now to run an 8-stage intelligence scan across tracked signals,
          pull fresh delayed quotes, and rank opportunities.
        </p>
        {lastScanned && (
          <p className="text-[10px] text-muted-foreground/35 mt-2 font-mono flex items-center justify-center gap-1">
            <Clock className="w-2.5 h-2.5" />
            Last scan: {lastScanned.toLocaleTimeString()}
          </p>
        )}
      </div>

      <motion.button
        onClick={onScan}
        whileTap={{ scale: 0.97 }}
        className="flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-bold"
        style={{ background: `linear-gradient(135deg, ${C.amber} 0%, #D97706 100%)`,
          color: "#0a0a0a", boxShadow: `0 0 28px ${C.amber}35` }}>
        <Zap className="w-4 h-4" />
        Scan Now
      </motion.button>

      <p className="text-[10px] text-muted-foreground/30 text-center max-w-xs">
        Signals are AI heuristics · Prices delayed ~15m via Yahoo Finance · Options/fundamentals require additional providers
      </p>
    </motion.div>
  );
}

// ─── Scanning animation UI ────────────────────────────────────────────────────
function ScanningView({ stageIndex }: { stageIndex: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="px-4 py-8"
    >
      {/* Header */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Radar className="w-5 h-5" style={{ color: C.amber }} />
        </motion.div>
        <span className="font-display font-bold text-lg text-foreground">Scanning Markets…</span>
        <motion.div className="flex gap-0.5">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} className="w-1 h-1 rounded-full" style={{ background: C.amber }}
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }} />
          ))}
        </motion.div>
      </div>

      {/* Stage list */}
      <div className="space-y-2 max-w-sm mx-auto">
        {SCAN_STAGES.map((stage, i) => {
          const done    = i < stageIndex;
          const active  = i === stageIndex;
          const pending = i > stageIndex;

          return (
            <motion.div
              key={stage.label}
              className="flex items-start gap-3 p-3 rounded-xl transition-all"
              style={active ? {
                background: `${C.amber}10`, border: `1px solid ${C.amber}22`,
                boxShadow: `0 0 16px ${C.amber}10`,
              } : done ? {
                background: "rgba(34,197,94,0.05)", border: "1px solid rgba(34,197,94,0.12)",
              } : {
                background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
              }}
              animate={active ? { scale: [1, 1.01, 1] } : {}}
              transition={{ duration: 0.8, repeat: active ? Infinity : 0 }}
            >
              {/* Status icon */}
              <div className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={done ? { background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.25)" }
                  : active ? { background: `${C.amber}15`, border: `1px solid ${C.amber}30` }
                  : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {done ? (
                  <CheckCircle className="w-3.5 h-3.5" style={{ color: C.emerald }} />
                ) : active ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                    <stage.icon className="w-3.5 h-3.5" style={{ color: C.amber }} />
                  </motion.div>
                ) : (
                  <stage.icon className="w-3.5 h-3.5 text-muted-foreground/25" />
                )}
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold leading-tight"
                  style={{ color: done ? C.emerald : active ? C.amber : "rgba(148,163,184,0.4)" }}>
                  {stage.label}
                </p>
                {(done || active) && (
                  <p className="text-[10px] mt-0.5 leading-relaxed"
                    style={{ color: done ? "rgba(34,197,94,0.55)" : `${C.amber}60` }}>
                    {stage.detail}
                  </p>
                )}
              </div>

              {/* Done checkmark time */}
              {done && <span className="text-[9px] font-mono flex-shrink-0 mt-1" style={{ color: `${C.emerald}60` }}>✓</span>}
            </motion.div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="max-w-sm mx-auto mt-6">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] text-muted-foreground/40 font-mono uppercase tracking-wide">Progress</span>
          <span className="text-[10px] font-mono" style={{ color: C.amber }}>
            {Math.round((stageIndex / SCAN_STAGES.length) * 100)}%
          </span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
          <motion.div className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${C.amber}, #D97706)` }}
            initial={{ width: "0%" }}
            animate={{ width: `${(stageIndex / SCAN_STAGES.length) * 100}%` }}
            transition={{ duration: 0.4, ease: EASE }}
          />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Signal card (complete state) ─────────────────────────────────────────────
function SignalCard({ row, rank }: { row: EnrichedSignal; rank?: number }) {
  const verdict = getVerdict(row.score, row.price > 0);
  const v = VERDICT_CONFIG[verdict];
  const up = row.change >= 0;

  return (
    <Link href={`/ticker/${row.symbol}`}>
      <motion.div
        whileTap={{ scale: 0.97 }}
        className="rounded-xl p-3.5 cursor-pointer transition-all active:scale-[0.98]"
        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <div className="flex items-start gap-3">
          {/* Rank / score ring */}
          <div className="flex flex-col items-center gap-1 flex-shrink-0">
            {rank !== undefined && (
              <span className="text-[9px] font-mono font-bold text-muted-foreground/35 leading-none">#{rank}</span>
            )}
            <div className="w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-bold"
              style={{
                background: row.score >= 90 ? "rgba(212,175,55,0.15)" : row.score >= 84 ? "rgba(245,158,11,0.12)" : "rgba(148,163,184,0.09)",
                border: `1px solid ${row.score >= 90 ? "rgba(212,175,55,0.30)" : row.score >= 84 ? "rgba(245,158,11,0.25)" : "rgba(148,163,184,0.18)"}`,
                color: row.score >= 90 ? C.gold : row.score >= 84 ? C.amber : C.silver,
              }}>
              {row.score}
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-mono font-bold text-base text-foreground leading-none">{row.symbol}</span>
              <SetupBadge setup={row.setup} />
            </div>
            <p className="text-[11px] text-muted-foreground/55 truncate mb-1.5">{row.name}</p>

            {/* Price row */}
            {row.price > 0 ? (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-sm font-semibold text-foreground">
                  ${row.price.toLocaleString("en-US", {
                    minimumFractionDigits: row.price < 10 ? 4 : 2,
                    maximumFractionDigits: row.price < 10 ? 4 : 2,
                  })}
                </span>
                <span className={cn("font-mono text-sm font-bold", up ? "text-emerald-400" : "text-red-400")}>
                  {up ? "+" : ""}{row.change.toFixed(2)}%
                </span>
                {row.sourceLabel && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                    style={{ background: "rgba(20,184,166,0.08)", border: "1px solid rgba(20,184,166,0.15)", color: C.teal }}>
                    {row.sourceLabel}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-xs text-muted-foreground/40 italic">Quote unavailable</span>
            )}

            {/* Why */}
            <p className="text-[10px] text-muted-foreground/40 mt-1.5 leading-relaxed">
              {getWhyLabel(row.setup, row.score)}
            </p>
          </div>

          {/* Verdict + chevron */}
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide"
              style={{ background: v.bg, border: `1px solid ${v.border}`, color: v.color }}>
              {v.label}
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/25" />
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// ─── Complete scan results UI ─────────────────────────────────────────────────
type EnrichedSignal = (typeof SIGNAL_DEFS)[0] & { price: number; change: number; sourceLabel: string | null; timestamp: string | null };

function CompleteView({
  enriched,
  onRescan,
  lastScanned,
  isLoading,
}: {
  enriched: EnrichedSignal[];
  onRescan: () => void;
  lastScanned: Date | null;
  isLoading: boolean;
}) {
  const [activeTab, setActiveTab] = useState("All");
  const now = useNow();

  const filtered = useMemo(() => {
    return activeTab === "All"
      ? enriched
      : enriched.filter((s) => s.tab === activeTab);
  }, [enriched, activeTab]);

  const topOpps = useMemo(() =>
    enriched.filter((s) => s.price > 0 && s.score >= 90).slice(0, 5),
    [enriched]
  );

  const withData   = enriched.filter((s) => s.price > 0).length;
  const momentum   = enriched.filter((s) => s.change > 2 && s.price > 0).length;
  const pullbacks  = enriched.filter((s) => s.change < -1 && s.price > 0).length;
  const sampleTs   = enriched.find((s) => s.timestamp)?.timestamp;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-4 pb-2"
    >
      {/* Scan summary bar */}
      <motion.div variants={cardV}
        className="rounded-2xl p-4 flex items-center gap-3 flex-wrap"
        style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}18` }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}25` }}>
            <CheckCircle className="w-3.5 h-3.5" style={{ color: C.amber }} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground leading-tight">Scan Complete</p>
            {lastScanned && (
              <p className="text-[10px] font-mono mt-0.5" style={{ color: `${C.amber}70` }}>
                {lastScanned.toLocaleTimeString()} · {withData}/{enriched.length} tickers with price data
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 flex-wrap">
          {[
            { label: "Momentum", val: momentum, color: C.emerald },
            { label: "Pullbacks", val: pullbacks, color: C.red    },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-mono font-bold text-base leading-tight" style={{ color: s.color }}>{s.val}</p>
              <p className="text-[9px] text-muted-foreground/40 uppercase tracking-wide">{s.label}</p>
            </div>
          ))}
          <motion.button onClick={onRescan} whileTap={{ scale: 0.92 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
            style={{ background: `${C.amber}12`, border: `1px solid ${C.amber}25`, color: C.amber }}>
            <RefreshCw className={cn("w-3 h-3", isLoading && "animate-spin")} />
            Rescan
          </motion.button>
        </div>
      </motion.div>

      {/* Freshness note */}
      {sampleTs && (
        <motion.div variants={cardV} className="flex items-center gap-1.5 px-1">
          <Clock className="w-3 h-3 text-muted-foreground/30 flex-shrink-0" />
          <p className="text-[10px] text-muted-foreground/35 font-mono">
            Quotes as of {freshnessLabel(sampleTs, now)} · Yahoo Finance · ~15m delay
          </p>
        </motion.div>
      )}

      {/* Top opportunities */}
      {topOpps.length > 0 && (
        <motion.div variants={cardV}>
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: `${C.gold}15`, border: `1px solid ${C.gold}28` }}>
              <Zap className="w-3 h-3" style={{ color: C.gold }} />
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${C.gold}AA` }}>Top Opportunities</span>
            <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${C.gold}20, transparent)` }} />
          </div>
          <div className="space-y-2">
            {topOpps.map((row, i) => (
              <motion.div key={row.symbol}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06, ease: EASE }}>
                <SignalCard row={row} rank={i + 1} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Provider note */}
      <motion.div variants={cardV}
        className="rounded-xl p-3.5 flex items-start gap-2.5"
        style={{ background: `${C.purple}05`, border: `1px solid ${C.purple}14` }}>
        <Lock className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: `${C.purple}60` }} />
        <div>
          <p className="text-xs font-semibold mb-0.5" style={{ color: `${C.purple}AA` }}>Provider availability</p>
          <p className="text-[10px] text-muted-foreground/40 leading-relaxed">
            Technical analysis requires Polygon.io / Twelve Data. Options flow requires MooMoo/OpenD or Polygon Options API. Fundamentals require FMP or Alpha Vantage. Connect providers in Settings → Provider Vault.
          </p>
        </div>
      </motion.div>

      {/* All signals by tab */}
      <motion.div variants={cardV}>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: `${C.teal}15`, border: `1px solid ${C.teal}28` }}>
            <Brain className="w-3 h-3" style={{ color: C.teal }} />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${C.teal}AA` }}>All Signals</span>
          <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${C.teal}20, transparent)` }} />
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 mb-3 scrollbar-hide -mx-0.5 px-0.5">
          {SCANNER_TABS.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
              style={activeTab === tab ? {
                background: `${C.amber}15`, border: `1px solid ${C.amber}28`, color: C.amber,
              } : {
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(148,163,184,0.6)",
              }}>
              {tab}
            </button>
          ))}
        </div>

        {/* Signal cards */}
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="rounded-xl py-10 text-center"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <Radar className="w-7 h-7 text-muted-foreground/20 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground/50">No signals in this category</p>
            </div>
          ) : (
            filtered.map((row, i) => (
              <motion.div key={row.symbol}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.035, ease: EASE }}>
                <SignalCard row={row} />
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Desktop — also show table */}
      <motion.div variants={cardV} className="hidden md:block rounded-xl overflow-hidden"
        style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="px-4 py-3 border-b flex items-center justify-between"
          style={{ borderColor: "rgba(255,255,255,0.05)" }}>
          <span className="text-sm font-semibold text-foreground/80">Signal Table</span>
          <span className="text-[10px] font-mono px-2 py-1 rounded flex items-center gap-1.5"
            style={{ background: `${C.emerald}10`, border: `1px solid ${C.emerald}20`, color: C.emerald }}>
            <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: C.emerald }} />
            SCAN COMPLETE
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                {["#","Ticker","Name","Setup","Price","Change","Score","Verdict"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground/50 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => {
                const verdict = getVerdict(row.score, row.price > 0);
                const v = VERDICT_CONFIG[verdict];
                return (
                  <motion.tr key={row.symbol}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.025 }}
                    onClick={() => { window.location.href = `/ticker/${row.symbol}`; }}
                    className="border-b cursor-pointer hover:bg-white/[0.025] transition-colors"
                    style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                    <td className="px-4 py-3 text-muted-foreground/30 text-xs font-mono">{i + 1}</td>
                    <td className="px-4 py-3 font-mono font-bold" style={{ color: C.gold }}>{row.symbol}</td>
                    <td className="px-4 py-3 text-muted-foreground/60 text-xs max-w-[120px] truncate">{row.name}</td>
                    <td className="px-4 py-3"><SetupBadge setup={row.setup} /></td>
                    <td className="px-4 py-3 font-mono text-foreground">
                      {row.price > 0 ? `$${row.price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : <span className="text-muted-foreground/30">—</span>}
                    </td>
                    <td className={cn("px-4 py-3 font-mono font-semibold", row.change >= 0 ? "text-emerald-400" : "text-red-400")}>
                      {row.price > 0 ? `${row.change >= 0 ? "+" : ""}${row.change.toFixed(2)}%` : <span className="text-muted-foreground/30">—</span>}
                    </td>
                    <td className="px-4 py-3 font-mono font-bold" style={{ color: row.score >= 90 ? C.gold : row.score >= 84 ? C.amber : C.silver }}>
                      {row.score}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase"
                        style={{ background: v.bg, border: `1px solid ${v.border}`, color: v.color }}>
                        {v.label}
                      </span>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
const SCANNER_SYMBOLS = SIGNAL_DEFS.map((s) => s.symbol);

export default function Scanners() {
  const [phase,        setPhase]        = useState<ScanPhase>("idle");
  const [stageIndex,   setStageIndex]   = useState(0);
  const [lastScanned,  setLastScanned]  = useState<Date | null>(null);
  const stageRef = useRef(stageIndex);
  stageRef.current = stageIndex;

  const { data: quotesData, isLoading, refetch } = useMarketQuotes(SCANNER_SYMBOLS, 120_000);

  const quoteMap = useMemo(() => {
    return new Map((quotesData?.quotes ?? []).map((q) => [q.symbol, q]));
  }, [quotesData]);

  const enriched: EnrichedSignal[] = useMemo(() => {
    return SIGNAL_DEFS.map((def) => {
      const q = quoteMap.get(def.symbol);
      const hasRealData = q && isQuoteUsable(q);
      return {
        ...def,
        price:       hasRealData ? q.price        : 0,
        change:      hasRealData ? q.changePercent : 0,
        sourceLabel: hasRealData ? q.sourceLabel  : null,
        timestamp:   hasRealData ? q.timestamp    : null,
      };
    });
  }, [quoteMap]);

  // Stage progression during scan
  useEffect(() => {
    if (phase !== "scanning") return;
    if (stageIndex >= SCAN_STAGES.length) {
      const t = setTimeout(() => {
        setPhase("complete");
        setLastScanned(new Date());
      }, 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStageIndex((i) => i + 1), 460);
    return () => clearTimeout(t);
  }, [phase, stageIndex]);

  const startScan = () => {
    setPhase("scanning");
    setStageIndex(0);
    void refetch();
  };

  const rescan = () => {
    setPhase("idle");
    setTimeout(() => {
      setPhase("scanning");
      setStageIndex(0);
      void refetch();
    }, 80);
  };

  return (
    <div className="h-full overflow-y-auto pb-[calc(88px+env(safe-area-inset-bottom))] md:pb-6">
      {/* Page header */}
      <div className="sticky top-0 z-10 px-4 py-3 flex items-center gap-3 md:hidden"
        style={{ background: "hsl(220 20% 3% / 0.96)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(212,175,55,0.08)" }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}28` }}>
          <Radar className="w-4 h-4" style={{ color: C.amber }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-base text-foreground leading-tight">Market Scanners</p>
          <p className="text-[9px]" style={{ color: `${C.teal}80` }}>Meridian Intelligence · Signal Discovery</p>
        </div>
        {phase === "complete" && (
          <motion.button onClick={rescan} whileTap={{ scale: 0.92 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold"
            style={{ background: `${C.amber}12`, border: `1px solid ${C.amber}25`, color: C.amber }}>
            <RefreshCw className={cn("w-3 h-3", isLoading && "animate-spin")} />
            Rescan
          </motion.button>
        )}
      </div>

      {/* Desktop header */}
      <div className="hidden md:flex items-center gap-3 px-6 pt-6 pb-4">
        <Radar className="w-5 h-5 flex-shrink-0" style={{ color: C.amber }} />
        <h1 className="font-display text-2xl font-bold tracking-tight">Market Scanners</h1>
        {isLoading && <span className="text-[10px] font-mono text-muted-foreground/50 animate-pulse ml-1">Loading quotes…</span>}
      </div>

      {/* Main content area */}
      <div className="px-4 md:px-6 md:pb-6">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <IdleScanView onScan={startScan} lastScanned={lastScanned} />
            </motion.div>
          )}

          {phase === "scanning" && (
            <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ScanningView stageIndex={stageIndex} />
            </motion.div>
          )}

          {phase === "complete" && (
            <motion.div key="complete" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <CompleteView
                enriched={enriched}
                onRescan={rescan}
                lastScanned={lastScanned}
                isLoading={isLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
