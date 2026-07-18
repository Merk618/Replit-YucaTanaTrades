import * as React from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppShell } from "@/components/app-shell";
import { TickerTape } from "@/components/ticker-tape";
import { AnimatedBackground } from "@/components/animated-background";
import { ParticleField } from "@/components/particle-field";
import { hasSession } from "@/hooks/use-session";

import Home from "@/pages/home";
import Charts from "@/pages/charts";
import Markets from "@/pages/markets";
import Scanners from "@/pages/scanners";
import Research from "@/pages/research";
import Portfolio from "@/pages/portfolio";
import Bots from "@/pages/bots";
import Journal from "@/pages/journal";
import Risk from "@/pages/risk";
import Settings from "@/pages/settings";
import Watchlist from "@/pages/watchlist";
import TickerIntelligence from "@/pages/ticker-intelligence";
import LoginPage from "@/pages/login";
import WelcomePage from "@/pages/welcome";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function LoginRedirect() {
  const [, navigate] = useLocation();
  React.useEffect(() => { navigate("/login"); }, []);
  return null;
}

function SessionGate({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();
  const valid = hasSession();
  React.useEffect(() => {
    if (!valid) navigate("/login");
  }, [valid]);
  if (!valid) return null;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      {/* Initial load → /login */}
      <Route path="/" component={LoginRedirect} />
      <Route path="/landing" component={LoginRedirect} />

      {/* Public sign-in screen — no AppShell */}
      <Route path="/login" component={LoginPage} />

      {/* Post-sign-in welcome — no AppShell, requires session */}
      <Route path="/welcome">
        <SessionGate>
          <WelcomePage />
        </SessionGate>
      </Route>

      {/* App routes — AppShell, requires session */}
      <Route>
        <SessionGate>
          <AppShell>
            <Switch>
              <Route path="/briefing" component={Home} />
              <Route path="/charts" component={Charts} />
              <Route path="/markets" component={Markets} />
              <Route path="/markets/stocks" component={Markets} />
              <Route path="/markets/crypto" component={Markets} />
              <Route path="/scanners" component={Scanners} />
              <Route path="/research" component={Research} />
              <Route path="/portfolio" component={Portfolio} />
              <Route path="/bots" component={Bots} />
              <Route path="/journal" component={Journal} />
              <Route path="/watchlist" component={Watchlist} />
              <Route path="/risk" component={Risk} />
              <Route path="/settings" component={Settings} />
              <Route path="/ticker/:symbol" component={TickerIntelligence} />
              <Route component={NotFound} />
            </Switch>
          </AppShell>
        </SessionGate>
      </Route>
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  const isPublic =
    location === "/" ||
    location === "/login" ||
    location === "/landing" ||
    location === "/welcome";

  if (isPublic) {
    return <Router />;
  }

  return (
    <>
      <div className="hidden md:block">
        <AnimatedBackground />
        <ParticleField />
      </div>
      <div className="flex flex-col h-screen overflow-hidden relative z-10">
        <div className="hidden md:block">
          <TickerTape />
        </div>
        <div className="flex-1 relative min-h-0">
          <Router />
        </div>
      </div>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppContent />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
