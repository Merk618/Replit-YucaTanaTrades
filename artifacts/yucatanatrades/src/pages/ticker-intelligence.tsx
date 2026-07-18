import * as React from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  ArrowLeft, Star, StarOff, TrendingUp, TrendingDown,
  Brain, BarChart2, Newspaper, Layers, Target, Lock,
  Clock, AlertTriangle, Activity, Bell, BookOpen,
  Shield, Zap, ChevronRight, Cpu, Flame, BarChart3,
  PieChart, Eye, RefreshCw, CircleDot, X, Check, Search,
} from "lucide-react";
import {
  useMarketQuotes, isQuoteUsable, formatPrice,
  freshnessLabel, freshnessColor, useNow,
} from "@/hooks/use-market";
import {
  useListWatchlistItems, useAddWatchlistItem, useRemoveWatchlistItem,
  getListWatchlistItemsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

// ─── Motion constants ────────────────────────────────────────────────────────
const EASE = [0.22, 1, 0.36, 1] as const;
const containerV: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.055 } } };
const cardV: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show:   { opacity: 1, y: 0,  filter: "blur(0px)", transition: { duration: 0.36, ease: EASE } },
};

// ─── Color palette ───────────────────────────────────────────────────────────
const C = {
  gold:    "#D4AF37",
  teal:    "#14B8A6",
  emerald: "#22C55E",
  red:     "#EF4444",
  purple:  "#A855F7",
  orange:  "#F97316",
  amber:   "#F59E0B",
  silver:  "#94A3B8",
  cyan:    "#22D3EE",
} as const;

// ─── Crypto symbol lookup ────────────────────────────────────────────────────
const CRYPTO_SYMBOLS = new Set(["BTC","ETH","SOL","SUI","XRP","LINK","AVAX","DOGE","ADA","DOT","MATIC","BNB","LTC","ATOM"]);
const isCrypto = (s: string) => CRYPTO_SYMBOLS.has(s.toUpperCase());

// ─── Section label ───────────────────────────────────────────────────────────
function SectionLabel({ label, icon: Icon, color = C.silver }: { label: string; icon: React.ElementType; color?: string }) {
  return (
    <div className="flex items-center gap-2 mb-2 mt-1">
      <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
        style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
        <Icon className="w-3 h-3" style={{ color }} />
      </div>
      <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${color}AA` }}>{label}</span>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${color}20 0%, transparent 80%)` }} />
    </div>
  );
}

// ─── Verdict card ────────────────────────────────────────────────────────────
type Verdict = "needs-data" | "watch" | "bullish" | "avoid";
const VERDICT_CONFIG: Record<Verdict, { label: string; color: string; bg: string; border: string; desc: string }> = {
  "needs-data": { label: "Needs Data",  color: C.silver,  bg: "rgba(148,163,184,0.07)", border: "rgba(148,163,184,0.18)", desc: "Connect a data provider to generate a signal verdict." },
  "watch":      { label: "Watch",       color: C.amber,   bg: "rgba(245,158,11,0.08)",  border: "rgba(245,158,11,0.22)",  desc: "Mixed signals — monitor for a cleaner setup." },
  "bullish":    { label: "Opportunity", color: C.emerald, bg: "rgba(34,197,94,0.08)",   border: "rgba(34,197,94,0.22)",   desc: "Setup aligns across multiple signals." },
  "avoid":      { label: "Avoid",       color: C.red,     bg: "rgba(239,68,68,0.08)",   border: "rgba(239,68,68,0.22)",   desc: "Risk conditions elevated — not a priority setup." },
};

function CommandSummaryCard({ symbol, hasPrice }: { symbol: string; hasPrice: boolean }) {
  const verdict: Verdict = "needs-data";
  const v = VERDICT_CONFIG[verdict];
  const isC = isCrypto(symbol);

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: v.bg, border: `1px solid ${v.border}` }}>
      <div className="px-4 pt-4 pb-3 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: `${v.color}88` }}>
              Command Summary
            </span>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide"
              style={{ background: `${v.color}18`, border: `1px solid ${v.color}30`, color: v.color }}>
              {v.label}
            </span>
          </div>
          <p className="text-xs text-muted-foreground/60 leading-relaxed">{v.desc}</p>
          {!hasPrice && (
            <p className="text-[10px] mt-1.5" style={{ color: `${C.silver}70` }}>
              Price data unavailable — signal generation requires at minimum a delayed quote.
            </p>
          )}
        </div>

        {/* Confidence ring */}
        <div className="flex-shrink-0 flex flex-col items-center gap-0.5">
          <svg width="48" height="48" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(148,163,184,0.10)" strokeWidth="4" />
            <circle cx="24" cy="24" r="20" fill="none" stroke={`${v.color}40`} strokeWidth="4"
              strokeDasharray={`${2 * Math.PI * 20 * 0} ${2 * Math.PI * 20}`}
              strokeLinecap="round" transform="rotate(-90 24 24)" />
          </svg>
          <span className="text-[9px] text-muted-foreground/35 font-mono -mt-1">—/100</span>
          <span className="text-[8px] text-muted-foreground/30 uppercase tracking-wider">confidence</span>
        </div>
      </div>

      <div className="border-t px-4 py-2.5 flex items-center gap-4 flex-wrap"
        style={{ borderColor: `${v.color}15` }}>
        {[
          { label: "Roth IRA Fit",    val: "N/A" },
          { label: "Tactical Fit",    val: "N/A" },
          { label: isC ? "Crypto Risk" : "Equity Risk", val: "N/A" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-1.5">
            <span className="text-[9px] text-muted-foreground/40 uppercase tracking-wide">{s.label}</span>
            <span className="text-[10px] font-mono font-semibold text-muted-foreground/50">{s.val}</span>
          </div>
        ))}
        <span className="ml-auto text-[9px] text-muted-foreground/30 flex items-center gap-1">
          <Cpu className="w-2.5 h-2.5" /> Requires AI provider
        </span>
      </div>
    </div>
  );
}

// ─── Premium unavailable card ─────────────────────────────────────────────────
function IntelCard({
  icon: Icon,
  title,
  color = C.silver,
  reason,
  provider,
  tag,
  children,
}: {
  icon: React.ElementType;
  title: string;
  color?: string;
  reason?: string;
  provider?: string;
  tag?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl overflow-hidden" style={{ background: `${color}06`, border: `1px solid ${color}15` }}>
      <div className="px-4 pt-3.5 pb-1 flex items-center gap-2.5 border-b" style={{ borderColor: `${color}12` }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}14`, border: `1px solid ${color}22` }}>
          <Icon className="w-3.5 h-3.5" style={{ color: `${color}BB` }} />
        </div>
        <span className="text-sm font-semibold text-foreground/80">{title}</span>
        {tag && (
          <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide"
            style={{ background: `${color}12`, border: `1px solid ${color}20`, color: `${color}BB` }}>
            {tag}
          </span>
        )}
      </div>
      <div className="px-4 py-3">
        {children ?? (
          <div className="space-y-1.5">
            <p className="text-[11px] text-muted-foreground/50 leading-relaxed">{reason}</p>
            {provider && (
              <div className="flex items-center gap-1.5 mt-2">
                <Lock className="w-2.5 h-2.5 text-muted-foreground/25 flex-shrink-0" />
                <p className="text-[10px] text-muted-foreground/30">
                  Unlock via: <span className="font-mono">{provider}</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Stat chip ───────────────────────────────────────────────────────────────
function StatChip({ label, value, color = C.silver }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-3 py-2 rounded-lg flex-1 min-w-0"
      style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <span className="text-[9px] text-muted-foreground/40 uppercase tracking-wider truncate">{label}</span>
      <span className="text-xs font-mono font-semibold truncate" style={{ color }}>{value}</span>
    </div>
  );
}

// ─── Risk flag row ───────────────────────────────────────────────────────────
function RiskRow({ label, level }: { label: string; level: "high" | "medium" | "info" }) {
  const dot = level === "high" ? C.red : level === "medium" ? C.amber : C.silver;
  const text = level === "high" ? "text-red-400/75" : level === "medium" ? "text-amber-400/75" : "text-muted-foreground/55";
  return (
    <div className="flex items-start gap-2 py-1.5">
      <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: dot }} />
      <p className={cn("text-[11px] leading-relaxed", text)}>{label}</p>
    </div>
  );
}

// ─── Reusable bottom sheet ────────────────────────────────────────────────────
function TiSheet({ open, onClose, title, color = C.gold, children }: {
  open: boolean; onClose: () => void; title: string; color?: string; children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div className="fixed inset-0 z-[70]"
            style={{ background: "rgba(0,0,0,0.70)", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }} onClick={onClose} />
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[71] rounded-t-3xl overflow-hidden"
            style={{
              background: "linear-gradient(180deg, hsl(225 28% 7%) 0%, hsl(225 28% 4%) 100%)",
              borderTop: `1px solid ${color}28`,
              boxShadow: `0 -8px 48px rgba(0,0,0,0.70)`,
            }}
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 42 }}
          >
            <div className="h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${color} 40%, ${color} 60%, transparent)` }} />
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/15" />
            </div>
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
              <p className="font-display font-bold text-base text-foreground">{title}</p>
              <button onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 space-y-4 overflow-y-auto" style={{ maxHeight: "65vh" }}>
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Alert drawer ─────────────────────────────────────────────────────────────
function AlertDrawer({ open, onClose, symbol }: { open: boolean; onClose: () => void; symbol: string }) {
  const [alertType, setAlertType] = React.useState<"price" | "pct" | "catalyst">("price");
  const [priceTarget, setPriceTarget] = React.useState("");
  const [pctMove, setPctMove] = React.useState("");
  const [direction, setDirection] = React.useState<"above" | "below">("above");
  const [saved, setSaved] = React.useState(false);

  const save = () => {
    const alerts: Array<{ symbol: string; type: string; value: string; direction?: string }> = JSON.parse(localStorage.getItem("meridian-alerts") ?? "[]");
    alerts.push({
      symbol,
      type: alertType,
      value: alertType === "price" ? priceTarget : alertType === "pct" ? pctMove : "catalyst",
      direction: alertType === "price" ? direction : undefined,
    });
    localStorage.setItem("meridian-alerts", JSON.stringify(alerts));
    setSaved(true);
    setTimeout(() => { setSaved(false); onClose(); }, 1400);
  };

  const canSave = alertType === "catalyst" || (alertType === "price" && priceTarget.trim() !== "") || (alertType === "pct" && pctMove.trim() !== "");

  return (
    <TiSheet open={open} onClose={onClose} title={`Alert — ${symbol}`} color={C.teal}>
      {/* Type tabs */}
      <div className="flex gap-2">
        {([
          { id: "price", label: "Price Target" },
          { id: "pct",   label: "% Move" },
          { id: "catalyst", label: "Catalyst" },
        ] as const).map((t) => (
          <button key={t.id} onClick={() => setAlertType(t.id)}
            className="flex-1 text-xs font-semibold py-2 rounded-xl transition-all"
            style={alertType === t.id ? {
              background: `${C.teal}18`, border: `1px solid ${C.teal}35`, color: C.teal,
            } : {
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(148,163,184,0.6)",
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Inputs */}
      {alertType === "price" && (
        <div className="space-y-3">
          <div className="flex gap-2">
            {(["above", "below"] as const).map((d) => (
              <button key={d} onClick={() => setDirection(d)}
                className="flex-1 text-xs font-semibold py-2 rounded-lg transition-all capitalize"
                style={direction === d ? { background: `${C.teal}14`, border: `1px solid ${C.teal}28`, color: C.teal }
                  : { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", color: "rgba(148,163,184,0.5)" }}>
                {d}
              </button>
            ))}
          </div>
          <input value={priceTarget} onChange={(e) => setPriceTarget(e.target.value)} type="number" placeholder="Price target e.g. 500.00"
            className="w-full rounded-xl px-4 py-3 text-sm bg-muted/40 border border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 font-mono" />
        </div>
      )}
      {alertType === "pct" && (
        <input value={pctMove} onChange={(e) => setPctMove(e.target.value)} type="number" placeholder="% threshold e.g. 5 (for ±5%)"
          className="w-full rounded-xl px-4 py-3 text-sm bg-muted/40 border border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 font-mono" />
      )}
      {alertType === "catalyst" && (
        <div className="rounded-xl p-4 text-center"
          style={{ background: `${C.teal}08`, border: `1px solid ${C.teal}18` }}>
          <Bell className="w-6 h-6 mx-auto mb-2" style={{ color: C.teal }} />
          <p className="text-sm font-semibold text-foreground mb-1">Catalyst Alert</p>
          <p className="text-xs text-muted-foreground/60 leading-relaxed">Saves a local reminder to watch for catalysts on {symbol}. Push delivery requires native app + provider connection.</p>
        </div>
      )}

      {/* Provider notice */}
      <div className="rounded-xl p-3 flex items-start gap-2.5" style={{ background: "rgba(148,163,184,0.04)", border: "1px solid rgba(148,163,184,0.10)" }}>
        <Lock className="w-3.5 h-3.5 text-muted-foreground/35 flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground/40 leading-relaxed">
          Alerts are saved locally on this device. Real-time push delivery requires a connected data provider in Settings → Provider Vault.
        </p>
      </div>

      {/* Save button */}
      <button onClick={save} disabled={!canSave || saved}
        className="w-full py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all disabled:opacity-40"
        style={{ background: saved ? `${C.teal}20` : `linear-gradient(135deg, ${C.teal} 0%, #0E8F84 100%)`,
          border: `1px solid ${C.teal}40`, color: saved ? C.teal : "#0a0a0a" }}>
        {saved ? <><Check className="w-4 h-4" /> Saved to Device</> : `Save Alert — ${symbol}`}
      </button>
    </TiSheet>
  );
}

// ─── Note drawer ──────────────────────────────────────────────────────────────
function NoteDrawer({ open, onClose, symbol }: { open: boolean; onClose: () => void; symbol: string }) {
  const key = `meridian-note-${symbol}`;
  const [note, setNote] = React.useState(() => "");
  const [saved, setSaved] = React.useState(false);

  React.useEffect(() => {
    if (open) setNote(localStorage.getItem(key) ?? "");
  }, [open, key]);

  const save = () => {
    localStorage.setItem(key, note);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  return (
    <TiSheet open={open} onClose={onClose} title={`Research Note — ${symbol}`} color={C.gold}>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={7}
        placeholder={`Your private research notes on ${symbol}…\n\nDocument your thesis, price targets, risk factors, or trade rationale. Notes are saved locally on this device.`}
        className="w-full rounded-xl px-4 py-3 text-sm bg-muted/40 border border-border/40 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/40 resize-none font-sans leading-relaxed"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] text-muted-foreground/35 font-mono">{note.length} chars · saved locally</span>
        <div className="flex gap-2">
          {note && (
            <button onClick={() => setNote("")}
              className="text-xs px-3 py-2 rounded-xl text-muted-foreground/50 hover:text-red-400 transition-colors"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              Clear
            </button>
          )}
          <button onClick={save} disabled={saved}
            className="flex items-center gap-2 text-sm font-bold px-5 py-2 rounded-2xl transition-all"
            style={{ background: saved ? `${C.gold}18` : `linear-gradient(135deg, ${C.gold} 0%, #B8860B 100%)`,
              border: `1px solid ${C.gold}35`, color: saved ? C.gold : "#0a0a0a" }}>
            {saved ? <><Check className="w-3.5 h-3.5" /> Saved</> : "Save Note"}
          </button>
        </div>
      </div>
    </TiSheet>
  );
}

// ─── Compare drawer ───────────────────────────────────────────────────────────
function CompareDrawer({ open, onClose, symbol }: { open: boolean; onClose: () => void; symbol: string }) {
  const [other, setOther] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const handle = () => {
    if (other.trim()) setSubmitted(true);
  };

  return (
    <TiSheet open={open} onClose={onClose} title={`Compare Tickers`} color={C.purple}>
      {!submitted ? (
        <>
          <div className="rounded-xl p-4 text-center mb-2"
            style={{ background: `${C.purple}08`, border: `1px solid ${C.purple}18` }}>
            <span className="font-mono text-2xl font-bold" style={{ color: C.purple }}>{symbol}</span>
            <p className="text-xs text-muted-foreground/50 mt-1">Base ticker</p>
          </div>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40" />
            <input value={other} onChange={(e) => setOther(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === "Enter") handle(); }}
              placeholder="Compare with… e.g. NVDA, BTC"
              className="w-full rounded-xl pl-10 pr-4 py-3 text-sm bg-muted/40 border border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 font-mono uppercase"
            />
          </div>
          <button onClick={handle} disabled={!other.trim()}
            className="w-full py-3 rounded-2xl text-sm font-bold disabled:opacity-40 transition-all"
            style={{ background: `linear-gradient(135deg, ${C.purple} 0%, #7C3AED 100%)`, color: "#fff" }}>
            Compare {symbol}{other ? ` vs ${other}` : ""}
          </button>
        </>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-3">
            <span className="font-mono font-bold text-lg" style={{ color: C.purple }}>{symbol}</span>
            <span className="text-muted-foreground/40 text-sm">vs</span>
            <span className="font-mono font-bold text-lg" style={{ color: C.teal }}>{other}</span>
          </div>
          <div className="rounded-xl p-4"
            style={{ background: "rgba(148,163,184,0.04)", border: "1px solid rgba(148,163,184,0.12)" }}>
            <div className="flex items-start gap-2.5">
              <Lock className="w-3.5 h-3.5 text-muted-foreground/35 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-foreground/70 mb-1">Full Comparison Requires Data Provider</p>
                <p className="text-[11px] text-muted-foreground/45 leading-relaxed">
                  Side-by-side technical analysis, fundamental comparison, and relative strength scoring requires Polygon.io, Financial Modeling Prep, or similar provider. Connect one in Settings → Provider Vault.
                </p>
              </div>
            </div>
          </div>
          {[
            { label: "Price Performance",        val: "Requires provider" },
            { label: "Relative Strength",         val: "Requires provider" },
            { label: "Fundamentals Comparison",   val: "Requires provider" },
            { label: "Technical Setup",           val: "Requires provider" },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center justify-between py-2 px-3 rounded-lg"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <span className="text-xs text-foreground/60">{label}</span>
              <span className="text-[10px] font-mono text-muted-foreground/35">{val}</span>
            </div>
          ))}
          <button onClick={() => { setSubmitted(false); setOther(""); }}
            className="w-full text-xs text-muted-foreground/40 hover:text-muted-foreground py-2 transition-colors">
            ← Compare different ticker
          </button>
        </div>
      )}
    </TiSheet>
  );
}

// ─── Action dock ─────────────────────────────────────────────────────────────
function ActionDock({
  isWatchlisted,
  onWatchlist,
  symbol,
  onAlert,
  onNote,
  onCompare,
}: {
  isWatchlisted: boolean;
  onWatchlist: () => void;
  symbol: string;
  onAlert: () => void;
  onNote: () => void;
  onCompare: () => void;
}) {
  return (
    <div className="fixed left-0 right-0 z-30 md:hidden px-4 pb-2"
      style={{ bottom: "calc(64px + env(safe-area-inset-bottom))" }}>
      <div className="rounded-2xl overflow-hidden flex items-center gap-2 px-3 py-2"
        style={{
          background: "hsl(225 28% 5% / 0.95)",
          backdropFilter: "blur(24px)",
          border: "1px solid rgba(212,175,55,0.15)",
          boxShadow: "0 -4px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.03)",
        }}>
        <motion.button
          onClick={onWatchlist}
          whileTap={{ scale: 0.88 }}
          className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl transition-all"
          style={isWatchlisted ? {
            background: "rgba(212,175,55,0.12)",
            border: "1px solid rgba(212,175,55,0.25)",
          } : {
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <Star
            className="w-4 h-4 transition-all"
            style={{ color: isWatchlisted ? C.gold : "rgba(148,163,184,0.5)", fill: isWatchlisted ? C.gold : "none" }}
          />
          <span className="text-[8px] font-semibold uppercase tracking-wide"
            style={{ color: isWatchlisted ? C.gold : "rgba(148,163,184,0.5)" }}>
            {isWatchlisted ? "Watching" : "Watch"}
          </span>
        </motion.button>

        {[
          { icon: Bell,     label: "Alert",   color: C.teal,   onClick: onAlert   },
          { icon: BookOpen, label: "Note",    color: C.gold,   onClick: onNote    },
          { icon: Eye,      label: "Compare", color: C.purple, onClick: onCompare },
        ].map(({ icon: Icon, label, color, onClick }) => (
          <motion.button key={label} whileTap={{ scale: 0.88 }} onClick={onClick}
            className="flex-1 flex flex-col items-center gap-1 py-1.5 rounded-xl transition-all active:brightness-125"
            style={{ background: "rgba(255,255,255,0.04)", border: `1px solid ${color}20` }}
          >
            <Icon className="w-4 h-4" style={{ color }} />
            <span className="text-[8px] font-semibold uppercase tracking-wide" style={{ color: `${color}CC` }}>{label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function TickerIntelligence() {
  const params  = useParams<{ symbol: string }>();
  const symbol  = (params.symbol ?? "").toUpperCase();
  const [, navigate] = useLocation();
  const now     = useNow();
  const queryClient = useQueryClient();
  const crypto  = isCrypto(symbol);

  const { data: quotesData, isLoading, isFetching, refetch } = useMarketQuotes([symbol], 30_000);
  const quote   = quotesData?.quotes?.[0];
  const usable  = quote ? isQuoteUsable(quote) : false;

  const { data: watchlistItems = [] } = useListWatchlistItems();
  const addItem    = useAddWatchlistItem();
  const removeItem = useRemoveWatchlistItem();

  const watchlistEntry = watchlistItems.find((w) => w.ticker.toUpperCase() === symbol);
  const isWatchlisted  = !!watchlistEntry;

  const handleWatchlistToggle = () => {
    if (isWatchlisted && watchlistEntry) {
      removeItem.mutate(
        { id: watchlistEntry.id },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListWatchlistItemsQueryKey() }) }
      );
    } else {
      addItem.mutate(
        { data: { ticker: symbol, priority: "medium", sector: null, notes: null } },
        { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListWatchlistItemsQueryKey() }) }
      );
    }
  };

  const [alertOpen,   setAlertOpen]   = React.useState(false);
  const [noteOpen,    setNoteOpen]    = React.useState(false);
  const [compareOpen, setCompareOpen] = React.useState(false);

  const priceUp    = usable && quote && (quote.changePercent ?? 0) >= 0;
  const priceColor = priceUp ? C.emerald : C.red;

  return (
    <div className="h-full overflow-y-auto pb-44 md:pb-6">

      {/* ── Sticky header ──────────────────────────────────────────────────── */}
      <div
        className="sticky top-0 z-20 px-4 py-3 flex items-center gap-3"
        style={{
          background: "hsl(220 20% 3% / 0.96)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(212,175,55,0.08)",
        }}
      >
        <motion.button
          onClick={() => navigate(-1 as never)}
          whileTap={{ scale: 0.9 }}
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <ArrowLeft className="w-4 h-4" />
        </motion.button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-mono font-bold text-xl text-foreground leading-none">{symbol}</p>
            {crypto && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase"
                style={{ background: `${C.orange}14`, border: `1px solid ${C.orange}25`, color: C.orange }}>
                Crypto
              </span>
            )}
          </div>
          <p className="text-[10px] mt-0.5" style={{ color: `${C.teal}80` }}>Ticker Intelligence · Meridian OS</p>
        </div>

        {/* Refresh */}
        <motion.button
          onClick={() => void refetch()}
          whileTap={{ scale: 0.9 }}
          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
        >
          <RefreshCw className={cn("w-3.5 h-3.5", isFetching && "animate-spin")} />
        </motion.button>

        {/* Watchlist star (desktop) */}
        <motion.button
          onClick={handleWatchlistToggle}
          whileTap={{ scale: 0.88 }}
          className="hidden md:flex w-9 h-9 rounded-xl items-center justify-center flex-shrink-0 transition-all"
          style={isWatchlisted ? {
            background: "rgba(212,175,55,0.15)",
            border: "1px solid rgba(212,175,55,0.30)",
          } : {
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Star className="w-4 h-4" style={{ color: isWatchlisted ? C.gold : undefined, fill: isWatchlisted ? C.gold : "none" }} />
        </motion.button>
      </div>

      {/* ── Content ────────────────────────────────────────────────────────── */}
      <motion.div
        variants={containerV}
        initial="hidden"
        animate="show"
        className="px-4 pt-4 space-y-3 md:max-w-2xl md:mx-auto"
      >

        {/* ── 1. Price hero card ──────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          {isLoading ? (
            <div className="rounded-2xl p-5 animate-pulse space-y-3"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="h-3 w-16 rounded bg-muted/30" />
                  <div className="h-9 w-36 rounded bg-muted/40" />
                </div>
                <div className="text-right space-y-2">
                  <div className="h-5 w-20 rounded bg-muted/30 ml-auto" />
                  <div className="h-3 w-14 rounded bg-muted/20 ml-auto" />
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-5 w-24 rounded-full bg-muted/20" />
                <div className="h-5 w-20 rounded-full bg-muted/20" />
              </div>
            </div>
          ) : usable && quote ? (
            <div className="rounded-2xl overflow-hidden" style={{
              background: `linear-gradient(135deg, ${priceColor}0A 0%, transparent 60%)`,
              border: `1px solid ${priceColor}20`,
              boxShadow: `0 0 40px ${priceColor}08`,
            }}>
              <div className="px-5 pt-5 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      {priceUp
                        ? <TrendingUp className="w-3.5 h-3.5" style={{ color: priceColor }} />
                        : <TrendingDown className="w-3.5 h-3.5" style={{ color: priceColor }} />
                      }
                      <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: `${priceColor}AA` }}>
                        {priceUp ? "Trending Up" : "Trending Down"}
                      </span>
                    </div>
                    <p className="font-mono text-[2.4rem] font-bold text-foreground leading-none tracking-tight">
                      {formatPrice(quote.price)}
                    </p>
                    <p className="text-[10px] text-muted-foreground/40 mt-1.5 font-mono">
                      {quote.sourceLabel ?? (crypto ? "CoinGecko" : "Yahoo Finance")} · {crypto ? "Reference data" : "Delayed ~15m"}
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0 pt-1">
                    <p className="font-mono text-2xl font-bold leading-tight" style={{ color: priceColor }}>
                      {quote.changePercent != null
                        ? `${quote.changePercent >= 0 ? "+" : ""}${quote.changePercent.toFixed(2)}%`
                        : "—"}
                    </p>
                    {quote.change != null && (
                      <p className="font-mono text-sm mt-0.5" style={{ color: `${priceColor}88` }}>
                        {quote.change >= 0 ? "+" : ""}{formatPrice(quote.change)}
                      </p>
                    )}
                  </div>
                </div>

                {quote.timestamp && (
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t" style={{ borderColor: `${priceColor}12` }}>
                    <Clock className="w-2.5 h-2.5 text-muted-foreground/30 flex-shrink-0" />
                    <span className={cn("text-[10px] font-mono transition-colors duration-1000", freshnessColor(quote.timestamp, now))}>
                      {freshnessLabel(quote.timestamp, now)}
                    </span>
                    <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full font-mono"
                      style={{ background: `${C.teal}10`, border: `1px solid ${C.teal}20`, color: C.teal }}>
                      {quote.sourceLabel ?? "Yahoo"}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl p-5 flex items-center gap-3"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "rgba(148,163,184,0.08)", border: "1px solid rgba(148,163,184,0.12)" }}>
                <Activity className="w-5 h-5 text-muted-foreground/30" />
              </div>
              <div>
                <p className="text-sm font-semibold text-muted-foreground/60">Price Unavailable</p>
                <p className="text-[11px] text-muted-foreground/40 mt-0.5">
                  <span className="font-mono">{symbol}</span> may not be covered by Yahoo Finance or CoinGecko.
                </p>
              </div>
            </div>
          )}
        </motion.div>

        {/* ── 2. Quick stat chips ─────────────────────────────────────────── */}
        <motion.div variants={cardV} className="flex gap-2">
          <StatChip label="Volume" value="Needs Provider" color={C.teal} />
          <StatChip label="Mkt Cap" value="Needs Provider" color={C.gold} />
          <StatChip label="52W Range" value="Needs Provider" color={C.silver} />
        </motion.div>

        {/* ── 3. Command Summary ──────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Command Summary" icon={Cpu} color={C.teal} />
          <CommandSummaryCard symbol={symbol} hasPrice={usable} />
        </motion.div>

        {/* ── 4. Technical Setup ──────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Technical Intelligence" icon={BarChart2} color={C.teal} />
          <IntelCard icon={BarChart2} title="Technical Setup" color={C.teal} tag="Provider Required"
            reason="Historical OHLCV candles are needed to compute RSI, MACD, moving averages, support/resistance levels, and trend direction."
            provider="Polygon.io · Twelve Data · FMP (historical candles)"
          >
            {/* Shimmer placeholder fields */}
            <div className="space-y-2.5">
              {["Trend Direction","Support Zone","Resistance Zone","RSI (14)","MACD Signal","Volatility (ATR)","Invalidation Level"].map((lbl) => (
                <div key={lbl} className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground/40">{lbl}</span>
                  <div className="h-3 w-16 rounded bg-muted/15 animate-pulse" />
                </div>
              ))}
              <div className="pt-1.5 border-t border-white/5">
                <p className="text-[10px] text-muted-foreground/30 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5 flex-shrink-0" />
                  Connect Polygon.io or Twelve Data in Settings → Provider Vault
                </p>
              </div>
            </div>
          </IntelCard>
        </motion.div>

        {/* ── 5. Fundamentals ─────────────────────────────────────────────── */}
        {!crypto && (
          <motion.div variants={cardV}>
            <SectionLabel label="Fundamental Snapshot" icon={Layers} color={C.gold} />
            <IntelCard icon={Layers} title="Fundamentals" color={C.gold} tag="Provider Required"
              reason="P/E ratio, EPS growth, revenue acceleration, debt-to-equity, and analyst price targets require a fundamentals provider."
              provider="FMP · Polygon.io · Alpha Vantage"
            >
              <div className="grid grid-cols-2 gap-2">
                {["P/E Ratio","EPS Growth","Revenue YoY","Debt/Equity","Analyst Target","Sector Rank"].map((lbl) => (
                  <div key={lbl} className="rounded-lg p-2.5"
                    style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <p className="text-[9px] text-muted-foreground/35 uppercase tracking-wide mb-1">{lbl}</p>
                    <div className="h-4 w-12 rounded bg-muted/15 animate-pulse" />
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-muted-foreground/30 flex items-center gap-1 mt-2.5">
                <Lock className="w-2.5 h-2.5 flex-shrink-0" />
                Connect a fundamentals provider in Settings
              </p>
            </IntelCard>
          </motion.div>
        )}

        {/* ── 6. Options Intelligence ─────────────────────────────────────── */}
        {!crypto && (
          <motion.div variants={cardV}>
            <SectionLabel label="Options Intelligence" icon={Target} color={C.purple} />
            <IntelCard icon={Target} title="Options Flow" color={C.purple} tag="Provider Required"
              reason="Put/call ratios, unusual block trades, IV rank, open interest, and options flow sweeps require an options-capable data feed."
              provider="MooMoo/OpenD · Polygon.io Options API · Tradier"
            >
              <div className="grid grid-cols-2 gap-2 mb-2.5">
                {["IV Rank","Put/Call Ratio","Unusual Flow","OI Change","Net Premium","Exp. This Week"].map((lbl) => (
                  <div key={lbl} className="rounded-lg p-2.5"
                    style={{ background: `${C.purple}06`, border: `1px solid ${C.purple}15` }}>
                    <p className="text-[9px] uppercase tracking-wide mb-1" style={{ color: `${C.purple}55` }}>{lbl}</p>
                    <div className="h-4 w-10 rounded animate-pulse" style={{ background: `${C.purple}12` }} />
                  </div>
                ))}
              </div>
              <div className="rounded-lg px-3 py-2 flex items-center gap-2"
                style={{ background: `${C.purple}08`, border: `1px solid ${C.purple}14` }}>
                <CircleDot className="w-3 h-3 flex-shrink-0" style={{ color: `${C.purple}60` }} />
                <p className="text-[10px]" style={{ color: `${C.purple}70` }}>
                  Unusual flow detection requires real-time options feed
                </p>
              </div>
            </IntelCard>
          </motion.div>
        )}

        {/* ── 7. Catalysts & News ─────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Catalysts & News" icon={Newspaper} color={C.amber} />
          <IntelCard icon={Newspaper} title="Catalysts & News" color={C.amber} tag="Provider Required"
            reason="Earnings calendar, analyst upgrades/downgrades, SEC filings, partnership announcements, and sector macro events require a news/events provider."
            provider="Polygon.io · FMP · Benzinga · Seeking Alpha"
          >
            <div className="space-y-2">
              {["Earnings Date","Last Analyst Action","Recent News","Sector Event","Macro Risk"].map((lbl) => (
                <div key={lbl} className="flex items-center justify-between py-1.5 border-b"
                  style={{ borderColor: "rgba(255,255,255,0.04)" }}>
                  <span className="text-[11px] text-muted-foreground/40">{lbl}</span>
                  <span className="text-[10px] font-mono" style={{ color: `${C.amber}50` }}>—</span>
                </div>
              ))}
            </div>
          </IntelCard>
        </motion.div>

        {/* ── 8. Portfolio Fit ────────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Portfolio Fit" icon={PieChart} color={C.emerald} />
          <IntelCard icon={PieChart} title="Portfolio Fit Analysis" color={C.emerald} tag="Import Required"
            reason="Roth IRA fit, individual account exposure, position sizing, and concentration warnings require your holdings to be connected."
            provider="Import CSV or sync holdings in the Portfolio module"
          >
            <div className="grid grid-cols-3 gap-2">
              {[
                { lbl: "Roth IRA Fit",   color: C.gold   },
                { lbl: "Tactical Fit",   color: C.emerald },
                { lbl: "Overlap Risk",   color: C.red     },
              ].map(({ lbl, color }) => (
                <div key={lbl} className="rounded-lg p-2.5 text-center"
                  style={{ background: `${color}06`, border: `1px solid ${color}14` }}>
                  <div className="w-8 h-8 rounded-full mx-auto mb-1.5 flex items-center justify-center"
                    style={{ background: `${color}10`, border: `1px solid ${color}18` }}>
                    <span className="text-[10px] font-mono" style={{ color: `${color}70` }}>—</span>
                  </div>
                  <p className="text-[9px] uppercase tracking-wide" style={{ color: `${color}60` }}>{lbl}</p>
                </div>
              ))}
            </div>
          </IntelCard>
        </motion.div>

        {/* ── 9. Risk Summary ─────────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Risk Summary" icon={Shield} color={C.amber} />
          <div className="rounded-xl overflow-hidden" style={{ background: `${C.amber}06`, border: `1px solid ${C.amber}18` }}>
            <div className="px-4 pt-3.5 pb-1 border-b flex items-center gap-2.5" style={{ borderColor: `${C.amber}14` }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.amber}14`, border: `1px solid ${C.amber}22` }}>
                <AlertTriangle className="w-3.5 h-3.5" style={{ color: `${C.amber}BB` }} />
              </div>
              <span className="text-sm font-semibold text-foreground/80">Risk Flags</span>
            </div>
            <div className="px-4 pb-3 divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
              {crypto ? (
                <>
                  <RiskRow label="High volatility asset — 24/7 market, no circuit breakers or halts" level="high" />
                  <RiskRow label="No options flow data available for crypto assets" level="info" />
                  <RiskRow label="Fundamentals N/A — reference market cap and dominance only" level="info" />
                  <RiskRow label="Correlation with BTC dominance not computed (provider required)" level="info" />
                </>
              ) : (
                <>
                  <RiskRow label="Position sizing vs. max limits requires portfolio import" level="medium" />
                  <RiskRow label="Options flow unavailable — connect Polygon or FMP for IV data" level="info" />
                  <RiskRow label="Earnings calendar data requires a news or events provider" level="info" />
                  <RiskRow label="Sector concentration check unavailable without holdings data" level="info" />
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── 10. AI Thesis ───────────────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="AI Thesis" icon={Brain} color={C.gold} />
          <div className="rounded-xl overflow-hidden" style={{ background: `${C.gold}06`, border: `1px solid ${C.gold}18` }}>
            <div className="px-4 pt-3.5 pb-3 border-b flex items-center justify-between gap-2" style={{ borderColor: `${C.gold}12` }}>
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.gold}14`, border: `1px solid ${C.gold}22` }}>
                  <Brain className="w-3.5 h-3.5" style={{ color: `${C.gold}BB` }} />
                </div>
                <div>
                  <span className="text-sm font-semibold text-foreground/80">AI Thesis Generator</span>
                  <p className="text-[9px] mt-0.5" style={{ color: `${C.gold}60` }}>Research-only · No fabricated data</p>
                </div>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide"
                style={{ background: `${C.gold}12`, border: `1px solid ${C.gold}22`, color: `${C.gold}AA` }}>
                AI Required
              </span>
            </div>

            <div className="px-4 py-3 space-y-3">
              {[
                { label: "Bull Case", icon: Zap,         color: C.emerald },
                { label: "Bear Case", icon: TrendingDown, color: C.red     },
                { label: "Monitor",   icon: Eye,          color: C.amber   },
              ].map(({ label, icon: Icon, color }) => (
                <div key={label} className="rounded-lg p-3"
                  style={{ background: `${color}06`, border: `1px solid ${color}12` }}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-3 h-3" style={{ color: `${color}80` }} />
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: `${color}80` }}>{label}</span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2.5 rounded bg-muted/12 animate-pulse w-full" />
                    <div className="h-2.5 rounded bg-muted/10 animate-pulse w-5/6" />
                    <div className="h-2.5 rounded bg-muted/8 animate-pulse w-4/6" />
                  </div>
                </div>
              ))}
              <p className="text-[10px] text-muted-foreground/30 flex items-center gap-1.5 pt-0.5">
                <Lock className="w-2.5 h-2.5 flex-shrink-0" />
                Configure an AI provider (OpenAI, DeepSeek, Gemini) in Settings → AI Providers
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── 11. Visual Flow Intelligence ────────────────────────────────── */}
        <motion.div variants={cardV}>
          <SectionLabel label="Flow Intelligence" icon={Flame} color={C.purple} />
          <div className="rounded-xl overflow-hidden" style={{ background: `${C.purple}08`, border: `1px solid ${C.purple}22` }}>
            <div className="px-4 pt-3.5 pb-3 border-b flex items-center gap-2.5" style={{ borderColor: `${C.purple}18` }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${C.purple}16`, border: `1px solid ${C.purple}28` }}>
                <BarChart3 className="w-3.5 h-3.5" style={{ color: `${C.purple}DD` }} />
              </div>
              <div>
                <span className="text-sm font-semibold text-foreground/85">Signal & Flow Cards</span>
                <p className="text-[10px] mt-0.5" style={{ color: `${C.purple}99` }}>Institutional & smart-money intelligence</p>
              </div>
              <span className="ml-auto text-[9px] px-2 py-1 rounded-full font-bold uppercase tracking-wide"
                style={{ background: `${C.purple}18`, border: `1px solid ${C.purple}30`, color: `${C.purple}CC` }}>
                Provider Required
              </span>
            </div>
            <div className="px-4 py-4 grid grid-cols-2 gap-3">
              {([
                { label: "Dark Pool Signal",  desc: "Institutional dark-pool print volume vs lit-exchange flow",  provider: "Polygon.io Options" },
                { label: "Whale Activity",    desc: "Block trades above $100K — unusual size vs 20-day average",  provider: "Unusual Whales · Polygon" },
                { label: "Smart Money",       desc: "Hedge-fund positioning inferred from prime-brokerage flow",   provider: "Institutional data feed" },
                { label: "Retail Sentiment",  desc: "Retail options-flow vs institutional order imbalance ratio",  provider: "MooMoo OpenD · Tradier" },
                { label: "Momentum Score",    desc: "Composite: RSI + MACD + volume + price action (1–100 scale)", provider: "Technical provider" },
                { label: "Breadth Rank",      desc: "Relative performance vs S&P 500 sector peers (percentile)",  provider: "Polygon.io · FMP" },
              ] as const).map((card) => (
                <div key={card.label} className="rounded-xl p-3.5 flex flex-col gap-2"
                  style={{ background: `${C.purple}06`, border: `1px solid ${C.purple}18` }}>
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="text-xs font-bold text-foreground/85 leading-tight">{card.label}</span>
                    <span className="text-[8px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0 uppercase tracking-wide"
                      style={{ background: `${C.purple}14`, border: `1px solid ${C.purple}25`, color: `${C.purple}CC` }}>
                      Locked
                    </span>
                  </div>
                  <p className="text-[10px] text-muted-foreground/60 leading-relaxed">{card.desc}</p>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <Lock className="w-2.5 h-2.5 flex-shrink-0" style={{ color: `${C.purple}70` }} />
                    <span className="text-[9px] font-mono leading-none" style={{ color: `${C.purple}70` }}>{card.provider}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-4 pb-4">
              <p className="text-[10px] text-center" style={{ color: `${C.purple}70` }}>
                Connect a data provider in{" "}
                <span className="font-semibold" style={{ color: `${C.purple}99` }}>Settings → Provider Vault</span>
                {" "}to unlock Flow Intelligence
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── 12. Data source footer ──────────────────────────────────────── */}
        <motion.div variants={cardV}>
          <div className="rounded-xl px-4 py-3.5 flex items-start gap-2.5"
            style={{ background: "rgba(148,163,184,0.03)", border: "1px solid rgba(148,163,184,0.09)" }}>
            <Clock className="w-3.5 h-3.5 text-muted-foreground/25 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-[10px] text-muted-foreground/35 leading-relaxed">
                Equity/ETF quotes: Yahoo Finance (~15m delay). Crypto: CoinGecko (reference data, not real-time).
                No live-feed pricing. No fabricated "LIVE" labels. Additional providers unlock technical, fundamental, options, and AI analysis.
              </p>
              <p className="text-[10px] mt-1.5 font-semibold" style={{ color: `${C.teal}50` }}>
                Settings → Provider Vault → Add Data Source
              </p>
            </div>
          </div>
        </motion.div>

        {/* ── Desktop action row ──────────────────────────────────────────── */}
        <motion.div variants={cardV} className="hidden md:flex items-center gap-2 pt-1">
          <motion.button onClick={handleWatchlistToggle} whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
            style={isWatchlisted ? {
              background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.25)", color: C.gold,
            } : {
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", color: "#94A3B8",
            }}>
            <Star className="w-4 h-4" style={{ fill: isWatchlisted ? C.gold : "none" }} />
            {isWatchlisted ? "Watching" : "Add to Watchlist"}
          </motion.button>
          {[
            { label: "Set Alert",  icon: Bell,     color: C.teal,   onClick: () => setAlertOpen(true)   },
            { label: "Add Note",   icon: BookOpen, color: C.gold,   onClick: () => setNoteOpen(true)    },
            { label: "Compare",    icon: Eye,      color: C.purple, onClick: () => setCompareOpen(true) },
          ].map(({ label, icon: Icon, color, onClick }) => (
            <motion.button key={label} whileTap={{ scale: 0.95 }} onClick={onClick}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:brightness-110"
              style={{ background: `${color}0C`, border: `1px solid ${color}22`, color }}>
              <Icon className="w-4 h-4" />
              {label}
            </motion.button>
          ))}
          <span className="ml-auto text-[10px] text-muted-foreground/30 flex items-center gap-1">
            <ChevronRight className="w-3 h-3" /> More actions with provider connections
          </span>
        </motion.div>

      </motion.div>

      {/* ── Mobile action dock ──────────────────────────────────────────────── */}
      <ActionDock
        isWatchlisted={isWatchlisted}
        onWatchlist={handleWatchlistToggle}
        symbol={symbol}
        onAlert={() => setAlertOpen(true)}
        onNote={() => setNoteOpen(true)}
        onCompare={() => setCompareOpen(true)}
      />

      {/* ── Action drawers ────────────────────────────────────────────────────── */}
      <AlertDrawer   open={alertOpen}   onClose={() => setAlertOpen(false)}   symbol={symbol} />
      <NoteDrawer    open={noteOpen}    onClose={() => setNoteOpen(false)}    symbol={symbol} />
      <CompareDrawer open={compareOpen} onClose={() => setCompareOpen(false)} symbol={symbol} />
    </div>
  );
}
