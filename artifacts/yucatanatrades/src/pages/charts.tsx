import * as React from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, CandlestickChart, LineChart as LineChartIcon, AreaChart,
  Crosshair, TrendingUp, Ruler, Type, Circle as CircleIcon, Eraser,
  Lock, Star, Settings as SettingsIcon, ChevronRight, Plus, Layers,
  MousePointer2, Minus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useMarketQuotes, formatPrice, isQuoteUsable, quoteBadge, useNow,
  freshnessLabel, type Quote,
} from "@/hooks/use-market";
import { useListWatchlistItems } from "@workspace/api-client-react";

/* ────────────────────────────────────────────────────────────────────────────
   Symbol catalog (search suggestions — quotes themselves come from the API)
──────────────────────────────────────────────────────────────────────────── */
const SYMBOL_CATALOG: { symbol: string; name: string; cls: "equity" | "etf" | "crypto" }[] = [
  { symbol: "SPY",  name: "SPDR S&P 500 ETF",        cls: "etf"    },
  { symbol: "QQQ",  name: "Invesco QQQ Trust",        cls: "etf"    },
  { symbol: "IWM",  name: "iShares Russell 2000",     cls: "etf"    },
  { symbol: "DIA",  name: "SPDR Dow Jones ETF",       cls: "etf"    },
  { symbol: "NVDA", name: "NVIDIA Corp",              cls: "equity" },
  { symbol: "MSFT", name: "Microsoft Corp",           cls: "equity" },
  { symbol: "AVGO", name: "Broadcom Inc",             cls: "equity" },
  { symbol: "AAPL", name: "Apple Inc",                cls: "equity" },
  { symbol: "AMZN", name: "Amazon.com Inc",           cls: "equity" },
  { symbol: "GOOGL",name: "Alphabet Inc",             cls: "equity" },
  { symbol: "META", name: "Meta Platforms",           cls: "equity" },
  { symbol: "TSLA", name: "Tesla Inc",                cls: "equity" },
  { symbol: "AMD",  name: "Advanced Micro Devices",   cls: "equity" },
  { symbol: "BTC",  name: "Bitcoin",                  cls: "crypto" },
  { symbol: "ETH",  name: "Ethereum",                 cls: "crypto" },
  { symbol: "SOL",  name: "Solana",                   cls: "crypto" },
  { symbol: "SUI",  name: "Sui",                      cls: "crypto" },
];

const symbolName = (s: string) =>
  SYMBOL_CATALOG.find((c) => c.symbol === s)?.name ?? s;

/* ────────────────────────────────────────────────────────────────────────────
   Timeframes
──────────────────────────────────────────────────────────────────────────── */
type TfId = "1D" | "5D" | "1M" | "3M" | "6M" | "1Y";
const TIMEFRAMES: { id: TfId; candles: number; intervalMs: number; interval: string; vol: number; intraday: boolean }[] = [
  { id: "1D", candles: 78, intervalMs: 5 * 60_000,            interval: "5m",  vol: 0.0016, intraday: true  },
  { id: "5D", candles: 65, intervalMs: 30 * 60_000,           interval: "30m", vol: 0.0035, intraday: true  },
  { id: "1M", candles: 22, intervalMs: 24 * 3_600_000,        interval: "1D",  vol: 0.012,  intraday: false },
  { id: "3M", candles: 64, intervalMs: 24 * 3_600_000,        interval: "1D",  vol: 0.013,  intraday: false },
  { id: "6M", candles: 128,intervalMs: 24 * 3_600_000,        interval: "1D",  vol: 0.013,  intraday: false },
  { id: "1Y", candles: 52, intervalMs: 7 * 24 * 3_600_000,    interval: "1W",  vol: 0.026,  intraday: false },
];

/* ────────────────────────────────────────────────────────────────────────────
   Deterministic demo series (seeded — NEVER presented as real history)
──────────────────────────────────────────────────────────────────────────── */
interface Candle { o: number; h: number; l: number; c: number; v: number; t: number }

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Synthetic base price for symbols without a usable real quote. */
function syntheticBase(symbol: string): number {
  const r = mulberry32(hashStr("base:" + symbol))();
  return 20 + r * 480;
}

function genSeries(symbol: string, tf: (typeof TIMEFRAMES)[number], anchor: number): Candle[] {
  const rng = mulberry32(hashStr(symbol + "::" + tf.id));
  const n = tf.candles;

  // Random-walk multipliers, then rescale so the series ENDS at the anchor.
  const rets: number[] = [];
  for (let i = 0; i < n; i++) {
    const trendBias = (rng() - 0.5) * 0.15; // gentle regime drift
    rets.push((rng() - 0.5 + trendBias * 0.2) * tf.vol * 2);
  }
  const cum: number[] = [];
  let acc = 1;
  for (let i = 0; i < n; i++) { acc *= 1 + rets[i]!; cum.push(acc); }
  const scale = anchor / cum[n - 1]!;

  // Anchor timestamps back from "now", spaced by the timeframe interval.
  const t0 = Date.now() - (n - 1) * tf.intervalMs;

  const candles: Candle[] = [];
  let prevClose = scale; // series start
  for (let i = 0; i < n; i++) {
    const c = cum[i]! * scale;
    const o = prevClose;
    const wickUp = Math.abs(rng()) * tf.vol * 1.2;
    const wickDn = Math.abs(rng()) * tf.vol * 1.2;
    const h = Math.max(o, c) * (1 + wickUp);
    const l = Math.min(o, c) * (1 - wickDn);
    const v = (0.35 + rng()) * (1 + Math.abs(c / o - 1) * 220);
    candles.push({ o, h, l, c, v, t: t0 + i * tf.intervalMs });
    prevClose = c;
  }
  return candles;
}

function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const out: number[] = [];
  let prev = values[0] ?? 0;
  for (let i = 0; i < values.length; i++) {
    prev = i === 0 ? values[0]! : values[i]! * k + prev * (1 - k);
    out.push(prev);
  }
  return out;
}

function fmtAxisTime(t: number, intraday: boolean): string {
  const d = new Date(t);
  if (intraday) {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
  }
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* ────────────────────────────────────────────────────────────────────────────
   Chart canvas (pure SVG)
──────────────────────────────────────────────────────────────────────────── */
type ChartStyle = "candles" | "line" | "area";

const UP = "#22C55E";
const DOWN = "#EF4444";

function CandleChartSvg({
  candles, width, height, style: chartStyle, showEma, showVolume, intraday,
  hoverIdx, onHover,
}: {
  candles: Candle[];
  width: number;
  height: number;
  style: ChartStyle;
  showEma: boolean;
  showVolume: boolean;
  intraday: boolean;
  hoverIdx: number | null;
  onHover: (i: number | null) => void;
}) {
  const padL = 6, padR = 58, padT = 14, padB = 20;
  const volH = showVolume ? Math.round(height * 0.16) : 0;
  const gap = showVolume ? 10 : 0;
  const priceH = height - padT - padB - volH - gap;
  const plotW = Math.max(width - padL - padR, 10);
  const n = candles.length;
  const step = plotW / n;
  const bodyW = Math.min(Math.max(step * 0.62, 1.5), 11);

  const emaValues = React.useMemo(
    () => ema(candles.map((c) => c.c), 20),
    [candles]
  );

  const [min, max] = React.useMemo(() => {
    let lo = Infinity, hi = -Infinity;
    for (const c of candles) { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }
    if (showEma) for (const e of emaValues) { lo = Math.min(lo, e); hi = Math.max(hi, e); }
    const pad = (hi - lo) * 0.06 || 1;
    return [lo - pad, hi + pad];
  }, [candles, emaValues, showEma]);

  const maxVol = React.useMemo(() => Math.max(...candles.map((c) => c.v), 1), [candles]);

  const x = (i: number) => padL + i * step + step / 2;
  const y = (p: number) => padT + priceH - ((p - min) / (max - min)) * priceH;
  const volY = (v: number) => padT + priceH + gap + volH - (v / maxVol) * volH;

  const closePath = React.useMemo(
    () => candles.map((c, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(c.c).toFixed(1)}`).join(" "),
    [candles, min, max, width, height] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const emaPath = React.useMemo(
    () => emaValues.map((e, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(e).toFixed(1)}`).join(" "),
    [emaValues, min, max, width, height] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // 5 horizontal gridlines + right-axis price labels
  const gridLevels = React.useMemo(() => {
    const out: number[] = [];
    for (let i = 0; i <= 4; i++) out.push(min + ((max - min) * i) / 4);
    return out;
  }, [min, max]);

  // ~6 time labels
  const timeIdx = React.useMemo(() => {
    const count = Math.min(6, n);
    const out: number[] = [];
    for (let i = 0; i < count; i++) out.push(Math.round((i * (n - 1)) / (count - 1)));
    return out;
  }, [n]);

  const last = candles[n - 1]!;
  const lastUp = last.c >= last.o;

  const handleMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = Math.round((px - padL - step / 2) / step);
    onHover(Math.max(0, Math.min(n - 1, i)));
  };

  const hover = hoverIdx != null ? candles[hoverIdx] : null;

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Illustrative demo candlestick chart — not real market history"
      className="block select-none touch-pan-y"
      onPointerMove={handleMove}
      onPointerLeave={() => onHover(null)}
    >
      <defs>
        <linearGradient id="chart-area-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(34,211,238,0.28)" />
          <stop offset="100%" stopColor="rgba(34,211,238,0)" />
        </linearGradient>
      </defs>

      {/* Watermark — keeps the demo nature unmistakable */}
      <text
        x={padL + plotW / 2}
        y={padT + priceH / 2}
        textAnchor="middle"
        className="font-mono"
        style={{ fontSize: Math.max(plotW / 16, 18), fill: "rgba(255,255,255,0.035)", letterSpacing: "0.3em", fontWeight: 700 }}
      >
        DEMO SERIES
      </text>

      {/* Grid + price axis */}
      {gridLevels.map((p, i) => (
        <g key={i}>
          <line x1={padL} y1={y(p)} x2={padL + plotW} y2={y(p)} stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
          <text x={width - padR + 8} y={y(p) + 3.5} className="font-mono" style={{ fontSize: 10, fill: "rgba(148,163,184,0.55)" }}>
            {formatPrice(p)}
          </text>
        </g>
      ))}
      {timeIdx.map((i) => (
        <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="font-mono" style={{ fontSize: 9, fill: "rgba(148,163,184,0.45)" }}>
          {fmtAxisTime(candles[i]!.t, intraday)}
        </text>
      ))}

      {/* Volume pane */}
      {showVolume && candles.map((c, i) => {
        const up = c.c >= c.o;
        return (
          <rect
            key={"v" + i}
            x={x(i) - bodyW / 2}
            y={volY(c.v)}
            width={bodyW}
            height={Math.max(padT + priceH + gap + volH - volY(c.v), 1)}
            fill={up ? UP : DOWN}
            opacity={hoverIdx === i ? 0.75 : 0.30}
          />
        );
      })}
      {showVolume && (
        <text x={padL + 2} y={padT + priceH + gap + 10} className="font-mono" style={{ fontSize: 9, fill: "rgba(148,163,184,0.40)", letterSpacing: "0.15em" }}>
          VOL
        </text>
      )}

      {/* Price series */}
      {chartStyle === "candles" && candles.map((c, i) => {
        const up = c.c >= c.o;
        const color = up ? UP : DOWN;
        const bodyTop = y(Math.max(c.o, c.c));
        const bodyH = Math.max(Math.abs(y(c.o) - y(c.c)), 1);
        const dim = hoverIdx != null && hoverIdx !== i;
        return (
          <g key={i} opacity={dim ? 0.55 : 1}>
            <line x1={x(i)} y1={y(c.h)} x2={x(i)} y2={y(c.l)} stroke={color} strokeWidth="1" />
            <rect x={x(i) - bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} fill={up ? color : color} rx={bodyW > 4 ? 1 : 0} />
          </g>
        );
      })}
      {chartStyle === "area" && (
        <path
          d={`${closePath} L ${x(n - 1).toFixed(1)} ${padT + priceH} L ${x(0).toFixed(1)} ${padT + priceH} Z`}
          fill="url(#chart-area-fill)"
        />
      )}
      {(chartStyle === "line" || chartStyle === "area") && (
        <path d={closePath} fill="none" stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
      )}

      {/* EMA overlay */}
      {showEma && (
        <path d={emaPath} fill="none" stroke="#D4AF37" strokeWidth="1.4" strokeLinejoin="round" opacity="0.9" strokeDasharray="none" />
      )}

      {/* Last price line + tag */}
      <line x1={padL} y1={y(last.c)} x2={padL + plotW} y2={y(last.c)} stroke={lastUp ? UP : DOWN} strokeWidth="1" strokeDasharray="3 4" opacity="0.6" />
      <rect x={width - padR + 2} y={y(last.c) - 9} width={padR - 6} height={18} rx={4} fill={lastUp ? "rgba(34,197,94,0.16)" : "rgba(239,68,68,0.16)"} stroke={lastUp ? "rgba(34,197,94,0.45)" : "rgba(239,68,68,0.45)"} strokeWidth="1" />
      <text x={width - padR + (padR - 6) / 2 + 2} y={y(last.c) + 3.5} textAnchor="middle" className="font-mono" style={{ fontSize: 10, fontWeight: 700, fill: lastUp ? UP : DOWN }}>
        {formatPrice(last.c)}
      </text>

      {/* Crosshair */}
      {hover && hoverIdx != null && (
        <g pointerEvents="none">
          <line x1={x(hoverIdx)} y1={padT} x2={x(hoverIdx)} y2={padT + priceH + gap + volH} stroke="rgba(212,175,55,0.45)" strokeWidth="1" strokeDasharray="2 3" />
          <line x1={padL} y1={y(hover.c)} x2={padL + plotW} y2={y(hover.c)} stroke="rgba(212,175,55,0.30)" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx={x(hoverIdx)} cy={y(hover.c)} r={3} fill="#D4AF37" />
          <rect x={Math.min(Math.max(x(hoverIdx) - 32, padL), padL + plotW - 64)} y={height - padB + 2} width={64} height={14} rx={3} fill="rgba(212,175,55,0.14)" stroke="rgba(212,175,55,0.35)" strokeWidth="0.5" />
          <text x={Math.min(Math.max(x(hoverIdx) - 32, padL), padL + plotW - 64) + 32} y={height - padB + 12} textAnchor="middle" className="font-mono" style={{ fontSize: 8.5, fill: "#D4AF37" }}>
            {fmtAxisTime(hover.t, intraday)}
          </text>
        </g>
      )}
    </svg>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Drawing tool rail (visual shell — tools unlock with a chart provider)
──────────────────────────────────────────────────────────────────────────── */
const TOOLS = [
  { icon: MousePointer2, label: "Select"      },
  { icon: Crosshair,     label: "Crosshair"   },
  { icon: TrendingUp,    label: "Trend line"  },
  { icon: Minus,         label: "Horizontal"  },
  { icon: Ruler,         label: "Fib retrace" },
  { icon: CircleIcon,    label: "Ellipse"     },
  { icon: Type,          label: "Text note"   },
  { icon: Eraser,        label: "Remove"      },
];

function ToolRail() {
  const [active, setActive] = React.useState(1);
  return (
    <div
      className="hidden lg:flex flex-col items-center gap-1 py-3 px-1.5 rounded-xl flex-shrink-0 self-start"
      style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
    >
      {TOOLS.map((t, i) => (
        <button
          key={t.label}
          onClick={() => setActive(i)}
          title={i <= 1 ? t.label : `${t.label} — drawing persistence arrives with a chart data provider`}
          className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-150"
          style={active === i
            ? { background: "rgba(212,175,55,0.14)", border: "1px solid rgba(212,175,55,0.30)", color: "#D4AF37" }
            : { border: "1px solid transparent", color: "rgba(148,163,184,0.55)" }}
        >
          <t.icon className="w-4 h-4" />
        </button>
      ))}
      <div className="w-6 h-px my-1.5" style={{ background: "rgba(255,255,255,0.08)" }} />
      <div
        className="flex flex-col items-center gap-0.5 px-1 py-1.5 rounded-md"
        title="Drawings are preview-only until a chart data provider is connected"
      >
        <Lock className="w-3 h-3 text-muted-foreground/40" />
        <span className="text-[7px] font-mono text-muted-foreground/40 uppercase tracking-wider text-center leading-tight">
          Tools<br />preview
        </span>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Indicator chips
──────────────────────────────────────────────────────────────────────────── */
function IndicatorChip({
  label, active, locked, onClick,
}: { label: string; active?: boolean; locked?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={locked ? undefined : onClick}
      title={locked ? `${label} needs a historical data provider — connect one in Settings` : undefined}
      className={cn(
        "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider transition-all whitespace-nowrap",
        locked && "cursor-not-allowed"
      )}
      style={active
        ? { background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.35)", color: "#22D3EE" }
        : locked
          ? { background: "rgba(148,163,184,0.05)", border: "1px solid rgba(148,163,184,0.12)", color: "rgba(148,163,184,0.45)" }
          : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", color: "rgba(200,205,215,0.75)" }}
    >
      {locked && <Lock className="w-2.5 h-2.5" />}
      {label}
    </button>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Watchlist panel
──────────────────────────────────────────────────────────────────────────── */
function WatchlistPanel({
  activeSymbol, onSelect,
}: { activeSymbol: string; onSelect: (s: string) => void }) {
  const { data: items = [], isLoading } = useListWatchlistItems();
  const tickers = React.useMemo(() => items.map((i) => i.ticker), [items]);
  const { data: quotesResp } = useMarketQuotes(tickers, 60_000);
  const quoteBySymbol = React.useMemo(() => {
    const m: Record<string, Quote> = {};
    for (const q of quotesResp?.quotes ?? []) if (isQuoteUsable(q)) m[q.symbol] = q;
    return m;
  }, [quotesResp]);

  return (
    <div className="glass-card rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <Star className="w-3.5 h-3.5 text-primary" />
        <span className="text-xs font-display font-semibold text-foreground uppercase tracking-wider">Watchlist</span>
        <span className="text-[10px] font-mono text-muted-foreground/40">{items.length}</span>
        <Link href="/watchlist" className="ml-auto text-[10px] font-mono text-muted-foreground/50 hover:text-primary transition-colors uppercase tracking-wider flex items-center gap-0.5">
          Manage <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {isLoading ? (
        <div className="p-4 text-xs text-muted-foreground/50 font-mono">Loading…</div>
      ) : items.length === 0 ? (
        <div className="p-5 text-center">
          <p className="text-xs text-muted-foreground/60 mb-2">Your watchlist is empty.</p>
          <Link href="/watchlist" className="text-[11px] font-semibold text-primary hover:underline inline-flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add tickers
          </Link>
        </div>
      ) : (
        <div className="max-h-[380px] overflow-y-auto">
          {items.map((item) => {
            const q = quoteBySymbol[item.ticker];
            const isActive = item.ticker === activeSymbol;
            const up = (q?.changePercent ?? 0) >= 0;
            return (
              <button
                key={item.id}
                onClick={() => onSelect(item.ticker)}
                className="w-full flex items-center gap-2 px-4 py-2.5 transition-colors text-left"
                style={isActive
                  ? { background: "rgba(212,175,55,0.08)", borderLeft: "2px solid #D4AF37" }
                  : { borderLeft: "2px solid transparent" }}
              >
                <div className="flex-1 min-w-0">
                  <span className={cn("font-mono text-xs font-bold block", isActive ? "text-primary" : "text-foreground")}>
                    {item.ticker}
                  </span>
                  {item.sector && (
                    <span className="text-[9px] text-muted-foreground/40 block truncate">{item.sector}</span>
                  )}
                </div>
                {q ? (
                  <div className="text-right flex-shrink-0">
                    <span className="font-mono text-xs text-foreground block">{formatPrice(q.price)}</span>
                    <span className="font-mono text-[10px] block" style={{ color: up ? UP : DOWN }}>
                      {up ? "+" : ""}{q.changePercent.toFixed(2)}%
                    </span>
                  </div>
                ) : (
                  <span className="text-[9px] font-mono text-muted-foreground/35 flex-shrink-0">no data</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Symbol search
──────────────────────────────────────────────────────────────────────────── */
function SymbolSearch({ value, onSelect }: { value: string; onSelect: (s: string) => void }) {
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);

  const matches = React.useMemo(() => {
    const q = query.trim().toUpperCase();
    if (!q) return SYMBOL_CATALOG.slice(0, 8);
    return SYMBOL_CATALOG.filter(
      (c) => c.symbol.startsWith(q) || c.name.toUpperCase().includes(q)
    ).slice(0, 8);
  }, [query]);

  const commit = (s: string) => {
    onSelect(s.toUpperCase().trim());
    setQuery("");
    setOpen(false);
  };

  return (
    <div className="relative w-full sm:w-60">
      <div
        className="flex items-center gap-2 h-9 px-3 rounded-lg"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)" }}
      >
        <Search className="w-3.5 h-3.5 text-muted-foreground/50 flex-shrink-0" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const top = matches[0]?.symbol ?? query;
              if (top.trim()) commit(top);
            }
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={`Search symbol · ${value}`}
          className="bg-transparent outline-none border-none text-xs font-mono text-foreground placeholder:text-muted-foreground/40 w-full"
        />
      </div>
      <AnimatePresence>
        {open && matches.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-10 left-0 right-0 z-30 rounded-lg overflow-hidden"
            style={{
              background: "hsl(225 25% 7% / 0.98)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(212,175,55,0.18)",
              boxShadow: "0 12px 40px rgba(0,0,0,0.6)",
            }}
          >
            {matches.map((m) => (
              <button
                key={m.symbol}
                onMouseDown={() => commit(m.symbol)}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors text-left"
              >
                <span className="font-mono text-xs font-bold text-foreground w-14 flex-shrink-0">{m.symbol}</span>
                <span className="text-[10px] text-muted-foreground/60 truncate flex-1">{m.name}</span>
                <span
                  className="text-[8px] font-mono uppercase px-1.5 py-0.5 rounded-full flex-shrink-0"
                  style={m.cls === "crypto"
                    ? { background: "rgba(34,211,238,0.10)", color: "#22D3EE", border: "1px solid rgba(34,211,238,0.25)" }
                    : { background: "rgba(212,175,55,0.10)", color: "#D4AF37", border: "1px solid rgba(212,175,55,0.22)" }}
                >
                  {m.cls}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Page
──────────────────────────────────────────────────────────────────────────── */
export default function Charts() {
  const [symbol, setSymbol] = React.useState("NVDA");
  const [tfId, setTfId] = React.useState<TfId>("3M");
  const [chartStyle, setChartStyle] = React.useState<ChartStyle>("candles");
  const [showEma, setShowEma] = React.useState(true);
  const [showVolume, setShowVolume] = React.useState(true);
  const [hoverIdx, setHoverIdx] = React.useState<number | null>(null);

  const now = useNow();

  // Real quote for the header (honest labeling; may be unavailable)
  const { data: quoteResp } = useMarketQuotes([symbol], 60_000);
  const quote = React.useMemo(() => {
    const q = quoteResp?.quotes?.find((x) => x.symbol === symbol);
    return isQuoteUsable(q) ? q : undefined;
  }, [quoteResp, symbol]);

  const tf = TIMEFRAMES.find((t) => t.id === tfId)!;

  // Demo series — anchored to the real last price when available so the chart
  // terminates at the real quote, but the candles themselves are illustrative.
  // The anchor is rounded so the 60s quote refetch doesn't visibly regenerate
  // the series on every small price tick.
  const rawAnchor = quote?.price ?? syntheticBase(symbol);
  const anchor = React.useMemo(() => {
    const magnitude = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(rawAnchor, 0.0001)))) - 1);
    return Math.round(rawAnchor / magnitude) * magnitude;
  }, [rawAnchor]);
  const candles = React.useMemo(
    () => genSeries(symbol, tf, anchor),
    [symbol, tf, anchor]
  );

  // Responsive chart width
  const chartBoxRef = React.useRef<HTMLDivElement>(null);
  const [chartW, setChartW] = React.useState(0);
  React.useEffect(() => {
    const el = chartBoxRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? 0;
      setChartW(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const chartH = chartW > 0 && chartW < 480 ? 300 : 400;

  const hover = hoverIdx != null ? candles[hoverIdx] : null;
  const legend = hover ?? candles[candles.length - 1]!;
  const legendUp = legend.c >= legend.o;
  const legendChange = ((legend.c - legend.o) / legend.o) * 100;

  const up = (quote?.changePercent ?? 0) >= 0;
  const badge = quote ? quoteBadge(quote) : null;

  return (
    <div className="px-4 py-4 md:p-6 pb-24 md:pb-6 space-y-4 max-w-[1600px] mx-auto">

      {/* ── Page header: symbol + real quote ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <CandlestickChart className="w-5 h-5 text-primary flex-shrink-0" />
            <h1 className="font-display font-bold text-xl md:text-2xl text-foreground tracking-tight">
              {symbol}
            </h1>
            <span className="text-xs text-muted-foreground/55 truncate">{symbolName(symbol)}</span>
            {badge ? (
              <span
                className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0"
                style={badge.tone === "delayed"
                  ? { background: "rgba(212,175,55,0.10)", border: "1px solid rgba(212,175,55,0.25)", color: "#D4AF37" }
                  : badge.tone === "live"
                    ? { background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.28)", color: "#22C55E" }
                    : badge.tone === "stale"
                      ? { background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.25)", color: "#EF4444" }
                      : { background: "rgba(34,211,238,0.10)", border: "1px solid rgba(34,211,238,0.25)", color: "#22D3EE" }}
              >
                {badge.text}
              </span>
            ) : (
              <span
                className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0"
                style={{ background: "rgba(148,163,184,0.08)", border: "1px solid rgba(148,163,184,0.20)", color: "#94A3B8" }}
              >
                No quote data
              </span>
            )}
          </div>

          {/* Real last price row */}
          <div className="flex items-baseline gap-3 mt-1.5 flex-wrap">
            {quote ? (
              <>
                <span className="font-mono text-2xl md:text-3xl font-bold text-foreground">
                  {formatPrice(quote.price)}
                </span>
                <span className="font-mono text-sm font-semibold" style={{ color: up ? UP : DOWN }}>
                  {up ? "+" : ""}{quote.change.toFixed(2)} ({up ? "+" : ""}{quote.changePercent.toFixed(2)}%)
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/40">
                  as of {freshnessLabel(quote.timestamp, now)}
                </span>
              </>
            ) : (
              <span className="text-xs text-muted-foreground/50">
                No usable quote for this symbol from connected sources.
              </span>
            )}
          </div>

          {/* Real day OHLC when the provider supplies it */}
          {quote && (quote.open ?? 0) > 0 && (quote.high ?? 0) > 0 && (quote.low ?? 0) > 0 && (
            <div className="flex items-center gap-3 mt-1 font-mono text-[10px] text-muted-foreground/55 flex-wrap">
              <span>O <span className="text-foreground/80">{formatPrice(quote.open!)}</span></span>
              <span>H <span style={{ color: UP }}>{formatPrice(quote.high!)}</span></span>
              <span>L <span style={{ color: DOWN }}>{formatPrice(quote.low!)}</span></span>
              <span>C <span className="text-foreground/80">{formatPrice(quote.price)}</span></span>
              <span className="text-muted-foreground/35">· day range · {quote.sourceLabel}</span>
            </div>
          )}
        </div>

        <SymbolSearch value={symbol} onSelect={setSymbol} />
      </motion.div>

      {/* ── Controls row ──────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.06 }}
        className="flex items-center gap-2 flex-wrap"
      >
        {/* Timeframes */}
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-lg overflow-x-auto"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {TIMEFRAMES.map((t) => (
            <button
              key={t.id}
              onClick={() => setTfId(t.id)}
              className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-all whitespace-nowrap"
              style={tfId === t.id
                ? { background: "rgba(212,175,55,0.15)", color: "#D4AF37", boxShadow: "0 0 12px rgba(212,175,55,0.10)" }
                : { color: "rgba(148,163,184,0.60)" }}
            >
              {t.id}
            </button>
          ))}
        </div>

        {/* Chart style */}
        <div
          className="flex items-center gap-0.5 p-0.5 rounded-lg"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          {([
            { id: "candles" as const, icon: CandlestickChart, label: "Candles" },
            { id: "line"    as const, icon: LineChartIcon,    label: "Line"    },
            { id: "area"    as const, icon: AreaChart,        label: "Area"    },
          ]).map((s) => (
            <button
              key={s.id}
              onClick={() => setChartStyle(s.id)}
              title={s.label}
              className="w-8 h-7 rounded-md flex items-center justify-center transition-all"
              style={chartStyle === s.id
                ? { background: "rgba(34,211,238,0.12)", color: "#22D3EE" }
                : { color: "rgba(148,163,184,0.55)" }}
            >
              <s.icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>

        {/* Indicators */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <IndicatorChip label="VOL"    active={showVolume} onClick={() => setShowVolume((v) => !v)} />
          <IndicatorChip label="EMA 20" active={showEma}    onClick={() => setShowEma((v) => !v)} />
          <IndicatorChip label="RSI 14" locked />
          <IndicatorChip label="MACD"   locked />
          <IndicatorChip label="VWAP"   locked />
          <IndicatorChip label="BB 20"  locked />
        </div>

        {/* Compare — future */}
        <button
          title="Multi-symbol overlay comparison arrives with a chart data provider"
          className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider cursor-not-allowed ml-auto"
          style={{ background: "rgba(148,163,184,0.05)", border: "1px dashed rgba(148,163,184,0.20)", color: "rgba(148,163,184,0.45)" }}
        >
          <Layers className="w-2.5 h-2.5" /> Compare <span className="text-[8px] opacity-60">SOON</span>
        </button>
      </motion.div>

      {/* ── Provider honesty banner ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg flex-wrap"
        style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.18)" }}
      >
        <span
          className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0"
          style={{ background: "rgba(245,158,11,0.14)", border: "1px solid rgba(245,158,11,0.35)", color: "#F59E0B" }}
        >
          Demo Series
        </span>
        <p className="text-[11px] text-muted-foreground/70 leading-relaxed flex-1 min-w-[200px]">
          Candles below are <span className="text-amber-400/90 font-semibold">illustrative demo data</span>
          {quote ? " anchored to the real last price" : ""} — no historical OHLC provider is connected yet.
          The header quote above is real ({quote ? quote.sourceLabel : "none available"}).
        </p>
        <Link
          href="/settings"
          className="flex items-center gap-1 text-[10px] font-mono font-semibold uppercase tracking-wider text-amber-400/90 hover:text-amber-300 transition-colors flex-shrink-0"
        >
          <SettingsIcon className="w-3 h-3" /> Connect provider
        </Link>
      </motion.div>

      {/* ── Main grid: tools + chart + watchlist ─────────────────────────── */}
      <div className="flex gap-3 items-start">
        <ToolRail />

        <div className="flex-1 min-w-0 space-y-3">
          {/* Chart card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="glass-card rounded-xl overflow-hidden"
          >
            {/* Chart legend bar (TradingView style) */}
            <div
              className="flex items-center gap-3 px-4 py-2.5 flex-wrap"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span className="font-mono text-xs font-bold text-foreground">{symbol}</span>
              <span className="font-mono text-[10px] text-muted-foreground/50">{tf.interval} · {tf.id}</span>
              <div className="flex items-center gap-2.5 font-mono text-[10px] flex-wrap">
                <span className="text-muted-foreground/50">O <span className="text-foreground/85">{formatPrice(legend.o)}</span></span>
                <span className="text-muted-foreground/50">H <span style={{ color: UP }}>{formatPrice(legend.h)}</span></span>
                <span className="text-muted-foreground/50">L <span style={{ color: DOWN }}>{formatPrice(legend.l)}</span></span>
                <span className="text-muted-foreground/50">C <span style={{ color: legendUp ? UP : DOWN }}>{formatPrice(legend.c)}</span></span>
                <span style={{ color: legendUp ? UP : DOWN }}>
                  {legendChange >= 0 ? "+" : ""}{legendChange.toFixed(2)}%
                </span>
              </div>
              {showEma && (
                <span className="font-mono text-[9px]" style={{ color: "#D4AF37" }}>EMA 20</span>
              )}
              <span
                className="ml-auto text-[8px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-widest flex-shrink-0"
                style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.30)", color: "#F59E0B" }}
              >
                Demo
              </span>
            </div>

            <div ref={chartBoxRef} className="w-full">
              {chartW > 0 && (
                <CandleChartSvg
                  candles={candles}
                  width={chartW}
                  height={chartH}
                  style={chartStyle}
                  showEma={showEma}
                  showVolume={showVolume}
                  intraday={tf.intraday}
                  hoverIdx={hoverIdx}
                  onHover={setHoverIdx}
                />
              )}
            </div>
          </motion.div>

          {/* RSI / oscillator pane — locked until provider */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="glass-card rounded-xl px-4 py-3.5 flex items-center gap-3"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(148,163,184,0.06)", border: "1px solid rgba(148,163,184,0.14)" }}
            >
              <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground/85">RSI · MACD · oscillator pane</p>
              <p className="text-[10px] text-muted-foreground/50 leading-relaxed">
                Real indicator math needs real historical bars. Unlocks the moment a chart data provider is connected.
              </p>
            </div>
            {/* Ghost sparkline */}
            <svg width="120" height="28" className="hidden sm:block flex-shrink-0 opacity-25">
              <path
                d="M 0 18 Q 10 6 20 14 T 40 12 T 60 20 T 80 8 T 100 16 T 120 10"
                fill="none" stroke="#94A3B8" strokeWidth="1.2" strokeDasharray="3 3"
              />
              <line x1="0" y1="7" x2="120" y2="7" stroke="rgba(239,68,68,0.4)" strokeWidth="0.6" strokeDasharray="2 3" />
              <line x1="0" y1="21" x2="120" y2="21" stroke="rgba(34,197,94,0.4)" strokeWidth="0.6" strokeDasharray="2 3" />
            </svg>
            <Link
              href="/settings"
              className="text-[10px] font-mono font-semibold uppercase tracking-wider text-primary/80 hover:text-primary transition-colors flex-shrink-0"
            >
              Providers →
            </Link>
          </motion.div>

          {/* Watchlist below chart on small/medium screens */}
          <div className="xl:hidden">
            <WatchlistPanel activeSymbol={symbol} onSelect={setSymbol} />
          </div>
        </div>

        {/* Watchlist sidebar on xl+ */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="hidden xl:block w-72 flex-shrink-0"
        >
          <WatchlistPanel activeSymbol={symbol} onSelect={setSymbol} />
        </motion.div>
      </div>
    </div>
  );
}
