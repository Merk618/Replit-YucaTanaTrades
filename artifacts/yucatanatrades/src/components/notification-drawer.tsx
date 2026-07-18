import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Bell, BellOff, Zap, Radar, Wifi, Star, ShieldAlert, Info, AlertCircle } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

const CATEGORIES = [
  {
    id: "price-alerts",
    label: "Price Alerts",
    icon: Zap,
    color: "#D4AF37",
    empty: "No price alerts set. Tap Alert on any ticker to create one.",
    items: [] as string[],
  },
  {
    id: "scan-results",
    label: "Scan Results",
    icon: Radar,
    color: "#F59E0B",
    empty: "Run a Scan on the Scanners page to see results here.",
    items: [] as string[],
  },
  {
    id: "provider-status",
    label: "Provider Status",
    icon: Wifi,
    color: "#14B8A6",
    empty: null,
    items: [
      "Yahoo Finance — Delayed equity quotes active (~15m)",
      "CoinGecko — Reference crypto pricing active",
      "Options feed — Not connected",
      "AI provider — Not configured",
    ],
  },
  {
    id: "watchlist",
    label: "Watchlist Movers",
    icon: Star,
    color: "#22C55E",
    empty: "Add tickers to your watchlist to track significant moves.",
    items: [] as string[],
  },
  {
    id: "risk-alerts",
    label: "Risk Alerts",
    icon: ShieldAlert,
    color: "#EF4444",
    empty: "No active risk alerts.",
    items: [] as string[],
  },
  {
    id: "system",
    label: "System",
    icon: Info,
    color: "#94A3B8",
    empty: null,
    items: [
      "Meridian OS — Founder Beta",
      "Push notifications require native app",
      "Local alert state saved to device only",
    ],
  },
];

function useLocalAlerts(): string[] {
  const raw = localStorage.getItem("meridian-alerts");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Array<{ symbol: string; type: string; value: string }>;
    return parsed.map((a) =>
      a.type === "price"
        ? `${a.symbol} — Price alert at $${a.value}`
        : a.type === "pct"
        ? `${a.symbol} — ±${a.value}% move alert`
        : `${a.symbol} — Catalyst alert`
    );
  } catch {
    return [];
  }
}

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function NotificationDrawer({ open, onClose }: NotificationDrawerProps) {
  const localAlerts = useLocalAlerts();

  const enriched = CATEGORIES.map((cat) => {
    if (cat.id === "price-alerts") return { ...cat, items: localAlerts };
    return cat;
  });

  const total = enriched.reduce((s, c) => s + c.items.length, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-[55]"
            style={{ background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[56] rounded-t-3xl overflow-hidden md:top-0 md:bottom-auto md:left-auto md:right-4 md:top-4 md:rounded-2xl md:w-80 md:max-h-[calc(100vh-2rem)]"
            style={{
              background: "linear-gradient(180deg, hsl(225 28% 6%) 0%, hsl(225 28% 4%) 100%)",
              borderTop: "1px solid rgba(212,175,55,0.15)",
              boxShadow: "0 -8px 48px rgba(0,0,0,0.70)",
              maxHeight: "80vh",
            }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 42 }}
          >
            {/* Gold accent bar */}
            <div className="h-[2px]" style={{ background: "linear-gradient(90deg, transparent, #D4AF37 30%, #14B8A6 70%, transparent)" }} />

            {/* Handle (mobile) */}
            <div className="md:hidden flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/15" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.22)" }}>
                  <Bell className="w-3.5 h-3.5 text-primary" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm text-foreground">Notifications</p>
                  <p className="text-[9px] text-muted-foreground/40 uppercase tracking-widest">
                    {total} active · Push: not configured
                  </p>
                </div>
              </div>
              <button onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Push notice */}
            <div className="mx-4 mt-3 rounded-xl px-3 py-2.5 flex items-start gap-2"
              style={{ background: "rgba(148,163,184,0.05)", border: "1px solid rgba(148,163,184,0.12)" }}>
              <BellOff className="w-3.5 h-3.5 text-muted-foreground/40 flex-shrink-0 mt-0.5" />
              <p className="text-[10px] text-muted-foreground/40 leading-relaxed">
                Push notifications require the native Meridian app. Price alerts are saved locally to this device.
              </p>
            </div>

            {/* Categories */}
            <div className="px-4 py-3 overflow-y-auto space-y-3" style={{ maxHeight: "55vh" }}>
              {enriched.map((cat) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ease: EASE }}
                >
                  {/* Category header */}
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
                      style={{ background: `${cat.color}14`, border: `1px solid ${cat.color}22` }}>
                      <cat.icon className="w-3 h-3" style={{ color: cat.color }} />
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.18em]" style={{ color: `${cat.color}AA` }}>
                      {cat.label}
                    </span>
                    {cat.items.length > 0 && (
                      <span className="ml-auto text-[9px] font-mono px-1.5 py-0.5 rounded-full"
                        style={{ background: `${cat.color}15`, color: cat.color }}>
                        {cat.items.length}
                      </span>
                    )}
                  </div>

                  {/* Items */}
                  {cat.items.length === 0 ? (
                    cat.empty ? (
                      <p className="text-[10px] text-muted-foreground/35 px-1.5 py-1 leading-relaxed">{cat.empty}</p>
                    ) : null
                  ) : (
                    <div className="space-y-1">
                      {cat.items.map((item, i) => (
                        <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-lg"
                          style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
                          <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ background: cat.color }} />
                          <p className="text-[11px] text-foreground/70 leading-relaxed">{item}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Clear alerts if any */}
              {localAlerts.length > 0 && (
                <button
                  onClick={() => { localStorage.removeItem("meridian-alerts"); onClose(); }}
                  className="w-full text-center text-[10px] text-red-400/60 hover:text-red-400 py-2 transition-colors"
                >
                  Clear all price alerts
                </button>
              )}
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
              <p className="text-[9px] text-muted-foreground/30 text-center">
                Settings → Provider Vault → Connect providers for live alerts
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
