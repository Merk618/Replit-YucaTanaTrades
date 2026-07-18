import * as React from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  X, TerminalSquare, Briefcase, Bot, BookOpen,
  ShieldAlert, Settings, BarChart3, Coins, Bell,
  Brain, Target, LogOut, TrendingUp, LayoutDashboard,
} from "lucide-react";

const MORE_ITEMS = [
  { name: "Briefing",   href: "/briefing",          icon: LayoutDashboard,color: "#D4AF37", desc: "AI daily briefing & command center"         },
  { name: "Portfolio",  href: "/portfolio",        icon: Briefcase,     color: "#22C55E", desc: "Allocation, P&L, account exposure"         },
  { name: "Research",   href: "/research",          icon: TerminalSquare,color: "#D4AF37", desc: "AI-assisted thesis & catalysts"             },
  { name: "Options",    href: "/scanners",          icon: Target,        color: "#A855F7", desc: "Flow, IV, put/call, unusual activity"        },
  { name: "Crypto",     href: "/markets/crypto",    icon: Coins,         color: "#F97316", desc: "BTC, ETH, SOL · Reference · CoinGecko"      },
  { name: "Risk",       href: "/risk",              icon: ShieldAlert,   color: "#F59E0B", desc: "Drawdown, volatility, sizing alerts"         },
  { name: "AI Lab",     href: "/research",          icon: Brain,         color: "#14B8A6", desc: "Multi-model thesis & signal analysis"        },
  { name: "Journal",    href: "/journal",           icon: BookOpen,      color: "#D4AF37", desc: "Trade notes & lessons learned"               },
  { name: "Alerts",     href: "/settings",          icon: Bell,          color: "#94A3B8", desc: "Price alerts & risk threshold pings"         },
  { name: "Markets",    href: "/markets/stocks",    icon: BarChart3,     color: "#D4AF37", desc: "Equities, ETFs · Delayed · Yahoo Finance"   },
  { name: "Bots",       href: "/bots",              icon: Bot,           color: "#14B8A6", desc: "Read-only signal engines"                    },
  { name: "Settings",   href: "/settings",          icon: Settings,      color: "#94A3B8", desc: "Provider Vault & system controls"            },
];

interface MobileMoreDrawerProps {
  open: boolean;
  onClose: () => void;
  onSignOut?: () => void;
}

export function MobileMoreDrawer({ open, onClose, onSignOut }: MobileMoreDrawerProps) {
  const [location] = useLocation();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="md:hidden fixed inset-0 z-50"
            style={{ background: "rgba(0,0,0,0.70)", backdropFilter: "blur(6px)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* Sheet */}
          <motion.div
            className="md:hidden fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl overflow-hidden"
            style={{
              background: "linear-gradient(180deg, hsl(225 28% 6%) 0%, hsl(225 28% 4%) 100%)",
              backdropFilter: "blur(28px)",
              borderTop: "1px solid rgba(212,175,55,0.15)",
              maxHeight: "85vh",
            }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
          >
            {/* Gold → teal gradient accent bar */}
            <div
              className="h-[2px] w-full flex-shrink-0"
              style={{ background: "linear-gradient(90deg, transparent, #D4AF37 25%, #14B8A6 75%, transparent)" }}
            />

            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/15" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 flex-shrink-0">
              <div>
                <p className="font-display font-bold text-base text-foreground">Meridian OS</p>
                <p className="text-[10px] text-muted-foreground/45 uppercase tracking-widest mt-0.5">All Modules</p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable grid */}
            <div className="px-4 overflow-y-auto" style={{ WebkitOverflowScrolling: "touch", paddingBottom: "calc(110px + env(safe-area-inset-bottom))", maxHeight: "calc(80vh - 100px)" }}>
              <div className="grid grid-cols-3 gap-2">
                {MORE_ITEMS.map((item) => {
                  const isActive = location === item.href || location.startsWith(item.href + "/");
                  const c = item.color;

                  return (
                    <Link key={`${item.name}-${item.href}`} href={item.href} onClick={onClose}>
                      <motion.div
                        className="rounded-2xl p-3 flex flex-col gap-2 cursor-pointer active:scale-[0.96] transition-transform"
                        style={isActive ? {
                          background: `${c}14`,
                          border: `1px solid ${c}28`,
                          boxShadow: `0 0 12px ${c}12`,
                        } : {
                          background: "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(255,255,255,0.07)",
                        }}
                        whileTap={{ scale: 0.94 }}
                      >
                        <div
                          className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                          style={{ background: `${c}14`, border: `1px solid ${c}22` }}
                        >
                          <item.icon className="w-4 h-4" style={{ color: isActive ? c : `${c}88` }} />
                        </div>
                        <p className="font-semibold text-xs leading-tight"
                          style={{ color: isActive ? c : "rgba(248,248,248,0.85)" }}>
                          {item.name}
                        </p>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>

              {/* Founder Beta badge */}
              <div className="mt-4 rounded-2xl p-3.5 flex items-center gap-3"
                style={{ background: "rgba(212,175,55,0.05)", border: "1px solid rgba(212,175,55,0.12)" }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(212,175,55,0.15)", border: "1px solid rgba(212,175,55,0.25)" }}>
                  <TrendingUp className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-primary">Founder Beta</p>
                  <p className="text-[9px] text-muted-foreground/40 mt-0.5">Research Mode · Read-Only · No Live Execution</p>
                </div>
              </div>

              {/* Sign Out */}
              {onSignOut && (
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={onSignOut}
                  className="mt-3 w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all"
                  style={{
                    background: "rgba(239,68,68,0.05)",
                    border: "1px solid rgba(239,68,68,0.12)",
                  }}
                >
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: "rgba(239,68,68,0.10)", border: "1px solid rgba(239,68,68,0.18)" }}>
                    <LogOut className="w-4 h-4 text-red-400/70" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-semibold text-red-400/80">Sign Out</p>
                    <p className="text-[9px] text-muted-foreground/40 mt-0.5">Return to landing page</p>
                  </div>
                </motion.button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
