import * as React from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { CandlestickChart, LineChart, Radar, Star, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const PRIMARY_NAV = [
  { name: "Charts",    href: "/charts",    icon: CandlestickChart },
  { name: "Markets",   href: "/markets",   icon: LineChart        },
  { name: "Scan",      href: "/scanners",  icon: Radar            },
  { name: "Watchlist", href: "/watchlist", icon: Star             },
];

const ACCENT: Record<string, { text: string; glow: string; beam: string }> = {
  "/charts":    { text: "#22D3EE", glow: "rgba(34,211,238,0.4)",  beam: "#22D3EE" },
  "/markets":   { text: "#22C55E", glow: "rgba(34,197,94,0.4)",   beam: "#22C55E" },
  "/scanners":  { text: "#F59E0B", glow: "rgba(245,158,11,0.4)",  beam: "#F59E0B" },
  "/watchlist": { text: "#D4AF37", glow: "rgba(212,175,55,0.4)",  beam: "#D4AF37" },
  more:         { text: "#94A3B8", glow: "rgba(148,163,184,0.3)", beam: "#94A3B8" },
};

interface MobileBottomNavProps {
  onMoreClick: () => void;
  moreOpen: boolean;
}

export function MobileBottomNav({ onMoreClick, moreOpen }: MobileBottomNavProps) {
  const [location] = useLocation();

  const isMoreActive =
    moreOpen ||
    !["/charts", "/markets", "/markets/stocks", "/markets/crypto", "/scanners", "/watchlist"].includes(
      location
    );

  return (
    <nav
      className="md:hidden"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 60,
        background:
          "linear-gradient(180deg, hsl(225 28% 4% / 0.94) 0%, hsl(225 28% 3% / 0.99) 100%)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        borderTop: "1px solid rgba(212,175,55,0.12)",
        boxShadow: "0 -4px 40px rgba(0,0,0,0.60), 0 -1px 0 rgba(255,255,255,0.03)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <div className="flex items-stretch h-16">
        {PRIMARY_NAV.map((item) => {
          const isActive = location.startsWith(item.href);
          const accent = ACCENT[item.href] ?? ACCENT["/charts"]!;

          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <motion.div
                className="relative flex flex-col items-center justify-center h-full gap-1 cursor-pointer select-none"
                whileTap={{ scale: 0.88 }}
                transition={{ duration: 0.1 }}
              >
                {/* Active top bar */}
                {isActive && (
                  <motion.div
                    layoutId="mobileActiveBar"
                    className="absolute top-0 left-1/2 -translate-x-1/2 rounded-b-full"
                    style={{ width: 32, height: 3, background: accent.beam }}
                    initial={false}
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}

                {/* Icon container */}
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200"
                  style={
                    isActive
                      ? {
                          background: `${accent.text}18`,
                          boxShadow: `0 0 18px ${accent.glow}`,
                        }
                      : {}
                  }
                >
                  {/* Scan icon gets special pulse when active */}
                  {item.href === "/scanners" && isActive ? (
                    <div className="relative flex items-center justify-center">
                      <motion.div
                        className="absolute rounded-full"
                        style={{ width: 28, height: 28, background: `${accent.text}20` }}
                        animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <item.icon
                        style={{ width: 18, height: 18, color: accent.text }}
                      />
                    </div>
                  ) : (
                    <item.icon
                      style={{
                        width: 18,
                        height: 18,
                        color: isActive ? accent.text : "rgba(148,163,184,0.55)",
                        transition: "color 0.2s",
                      }}
                    />
                  )}
                </div>

                <span
                  className="text-[9px] font-bold tracking-wider uppercase transition-colors duration-200"
                  style={{ color: isActive ? accent.text : "rgba(148,163,184,0.4)" }}
                >
                  {item.name}
                </span>
              </motion.div>
            </Link>
          );
        })}

        {/* More */}
        <motion.button
          className="flex-1 flex flex-col items-center justify-center gap-1 cursor-pointer select-none"
          onClick={onMoreClick}
          whileTap={{ scale: 0.88 }}
          transition={{ duration: 0.1 }}
        >
          <AnimatePresence initial={false}>
            {(moreOpen || isMoreActive) && (
              <motion.div
                layoutId="mobileActiveBar"
                className="absolute top-0 rounded-b-full"
                style={{ width: 32, height: 3, background: ACCENT.more.beam }}
                initial={false}
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
          </AnimatePresence>

          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200"
            style={
              moreOpen || isMoreActive
                ? {
                    background: "rgba(148,163,184,0.12)",
                    boxShadow: "0 0 16px rgba(148,163,184,0.25)",
                  }
                : {}
            }
          >
            <MoreHorizontal
              style={{
                width: 18,
                height: 18,
                color: moreOpen || isMoreActive ? "#94A3B8" : "rgba(148,163,184,0.55)",
                transition: "color 0.2s",
              }}
            />
          </div>
          <span
            className="text-[9px] font-bold tracking-wider uppercase transition-colors duration-200"
            style={{ color: moreOpen || isMoreActive ? "#94A3B8" : "rgba(148,163,184,0.4)" }}
          >
            More
          </span>
        </motion.button>
      </div>
    </nav>
  );
}

/**
 * Spacer that reserves the same height as the mobile bottom nav.
 * Render this at the bottom of any full-height scroll container
 * to prevent content from being hidden under the fixed nav.
 */
export function MobileNavSpacer() {
  return (
    <div
      className="md:hidden flex-shrink-0"
      style={{ height: "calc(64px + env(safe-area-inset-bottom))" }}
      aria-hidden="true"
    />
  );
}
