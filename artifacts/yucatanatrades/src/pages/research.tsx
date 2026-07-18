import { useState, useEffect, useRef } from "react";
import { Link, useSearch } from "wouter";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import {
  TerminalSquare, Send, Sparkles, TrendingUp, FileText, ChevronRight,
  Brain, Briefcase, Target, ShieldAlert, Coins, BarChart2,
  AlertTriangle, Zap, Settings, Lock, ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const cardV: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  show:   { opacity: 1, y: 0,  filter: "blur(0px)", transition: { duration: 0.34, ease: EASE } },
};
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

const C = { gold: "#D4AF37", teal: "#14B8A6", emerald: "#22C55E", purple: "#A855F7", amber: "#F59E0B", silver: "#94A3B8" } as const;

// ─── Advisor modes ─────────────────────────────────────────────────────────────
const ADVISOR_MODES = [
  { id: "portfolio",  label: "Portfolio Advisor",         icon: Briefcase,      color: C.emerald, prompt: "Review my portfolio allocation and identify the top 3 risks and opportunities." },
  { id: "ticker",     label: "Ticker Analyst",            icon: BarChart2,      color: C.gold,    prompt: "Provide a full analysis including bull/bear thesis, technicals, and risk factors." },
  { id: "options",    label: "Options Flow Analyst",      icon: Target,         color: C.purple,  prompt: "Analyze unusual options activity and explain what the flow implies about price direction." },
  { id: "risk",       label: "Risk Manager",              icon: ShieldAlert,    color: C.amber,   prompt: "Identify the top 5 portfolio risk factors and suggest mitigation strategies." },
  { id: "crypto",     label: "Crypto Analyst",            icon: Coins,          color: "#F97316", prompt: "Analyze current crypto market structure — is this a bull trend or a fakeout?" },
  { id: "regime",     label: "Market Regime",             icon: TrendingUp,     color: C.teal,    prompt: "Describe the current market regime (trend, volatility, breadth) and what sectors to favor." },
];

// ─── Quick prompts ─────────────────────────────────────────────────────────────
const PRESETS = [
  "What is the bull thesis for $NVDA in 2025?",
  "Compare $SMR vs $KTOS as long-term holds",
  "Explain cup and handle pattern for beginners",
  "What are the risks in the AI semiconductor space?",
  "How should I size a position for a high-conviction breakout?",
];

// ─── Research reports ──────────────────────────────────────────────────────────
const REPORTS = [
  { title: "AI Infrastructure Deep Dive — Q2 2025",         date: "Jun 1, 2025",  tags: ["AI", "Semis", "NVDA", "AVGO"], type: "Macro"    },
  { title: "Small Nuclear: SMR vs OKLO vs NNE",             date: "May 24, 2025", tags: ["Nuclear", "SMR", "OKLO"],      type: "Sector"   },
  { title: "Crypto Market Structure — Bull or Fake-Out?",   date: "May 18, 2025", tags: ["BTC", "ETH", "SOL", "Crypto"], type: "Macro"    },
  { title: "Defense Tech Tailwinds — KTOS & RTX Analysis",  date: "May 10, 2025", tags: ["Defense", "KTOS", "RTX"],      type: "Sector"   },
  { title: "Momentum Scanner Backtest — Jan–May 2025",      date: "May 5, 2025",  tags: ["Strategy", "Momentum"],        type: "Research" },
];

// ─── Mock AI response ──────────────────────────────────────────────────────────
type Message = { role: "user" | "ai"; content: string };
const MOCK_AI =
  "⚠ No AI provider configured\n\nTo receive real AI-powered analysis, connect OpenAI, Anthropic, Gemini, or DeepSeek in **Settings → Provider Vault**.\n\nOnce connected, this terminal can deliver:\n- Full bull/bear thesis generation\n- Technical breakdown with entry/target/stop logic\n- Earnings catalyst analysis\n- Real-time market Q&A\n\nNo analysis is generated without a live AI backend.";

// ─── Message bubble ────────────────────────────────────────────────────────────
function Bubble({ msg }: { msg: Message }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn("flex gap-3", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
    >
      <div className={cn(
        "w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold",
        msg.role === "ai" ? "bg-primary/20 text-primary" : "bg-muted text-foreground"
      )}>
        {msg.role === "ai" ? <Sparkles className="w-4 h-4" /> : "TX"}
      </div>
      <div className={cn(
        "max-w-[80%] rounded-xl px-4 py-3 text-sm leading-relaxed",
        msg.role === "ai" ? "bg-muted/50 text-foreground" : "bg-primary text-primary-foreground"
      )}>
        {msg.content.split("\n").map((line, j) => {
          if (line.startsWith("**") && line.endsWith("**"))
            return <p key={j} className="font-semibold mt-2 first:mt-0">{line.replace(/\*\*/g, "")}</p>;
          if (line.startsWith("*") && line.endsWith("*"))
            return <p key={j} className="italic opacity-60 mt-1 text-xs">{line.replace(/\*/g, "")}</p>;
          return line ? <p key={j} className="mt-1 first:mt-0">{line}</p> : <br key={j} />;
        })}
      </div>
    </motion.div>
  );
}

// ─── Report card ───────────────────────────────────────────────────────────────
function ReportCard({ r, i, onClick }: { r: typeof REPORTS[0]; i: number; onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: i * 0.05, ease: EASE }}
      onClick={onClick}
      className="p-3 rounded-xl cursor-pointer group transition-all"
      style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <p className="text-xs font-semibold text-foreground/85 group-hover:text-foreground transition-colors leading-snug flex-1">{r.title}</p>
        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 flex-shrink-0 mt-0.5 group-hover:text-primary transition-colors" />
      </div>
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[9px] px-1.5 py-0.5 rounded font-bold"
          style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.22)", color: C.gold }}>
          {r.type}
        </span>
        <span className="text-[10px] text-muted-foreground/45">{r.date}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {r.tags.map((tag) => (
          <span key={tag} className="text-[9px] px-1 py-0.5 rounded bg-muted/40 text-muted-foreground/50">{tag}</span>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Shared hook for chat state ─────────────────────────────────────────────────
function useChatState() {
  const [messages, setMessages] = useState<Message[]>([{
    role: "ai",
    content: "Welcome to the AI Research Terminal.\n\n*No AI provider configured — connect OpenAI, Anthropic, Gemini, or DeepSeek in Settings → Provider Vault to enable real analysis. Responses below are placeholder only.*",
  }]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const send = (text?: string) => {
    const msg = text ?? input;
    if (!msg.trim()) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setIsTyping(true);
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "ai", content: MOCK_AI }]);
      setIsTyping(false);
    }, 1200 + Math.random() * 600);
  };

  return { messages, input, setInput, isTyping, send };
}

// ─── Mobile: AI Command Center ─────────────────────────────────────────────────
function MobileAICommandCenter() {
  const { messages, input, setInput, isTyping, send } = useChatState();
  const [showChat, setShowChat] = useState(false);
  const [selectedMode, setSelectedMode] = useState<typeof ADVISOR_MODES[0] | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleMode = (mode: typeof ADVISOR_MODES[0]) => {
    setSelectedMode(mode);
    setShowChat(true);
    send(mode.prompt);
  };

  const handlePrompt = (p: string) => {
    setShowChat(true);
    send(p);
  };

  if (showChat) {
    return (
      <div className="flex flex-col h-full min-h-0">
        {/* Back + title */}
        <div className="flex items-center gap-2 mb-3 flex-shrink-0">
          <button onClick={() => { setShowChat(false); setSelectedMode(null); }}
            className="flex items-center gap-1.5 text-xs text-muted-foreground/70 hover:text-foreground transition-colors">
            ← Back
          </button>
          {selectedMode && (
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: `${selectedMode.color}14`, border: `1px solid ${selectedMode.color}25`, color: selectedMode.color }}>
              {selectedMode.label}
            </span>
          )}
          <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">
            SIMULATED
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pb-2">
          {messages.map((msg, i) => <Bubble key={i} msg={msg} />)}
          {isTyping && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div className="bg-muted/50 rounded-xl px-4 py-3 flex items-center gap-1">
                {[0, 1, 2].map((j) => (
                  <span key={j} className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                    style={{ animationDelay: `${j * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick presets */}
        <div className="flex gap-2 overflow-x-auto pb-2 flex-shrink-0 scrollbar-hide">
          {PRESETS.slice(0, 3).map((p) => (
            <button key={p} onClick={() => send(p)}
              className="flex-shrink-0 text-[10px] px-2.5 py-1.5 rounded-lg border text-muted-foreground hover:text-foreground transition-colors"
              style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}>
              {p.slice(0, 32)}…
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="flex gap-2 flex-shrink-0 pt-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Ask about any stock or strategy…"
            className="flex-1 rounded-xl px-3 py-2.5 text-sm bg-muted/50 border border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40"
          />
          <button onClick={() => send()} disabled={!input.trim() || isTyping}
            className="px-4 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 flex-shrink-0">
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-4 pb-2">

      {/* Provider status */}
      <motion.div variants={cardV} className="rounded-2xl p-4"
        style={{ background: `${C.amber}08`, border: `1px solid ${C.amber}18` }}>
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}28` }}>
            <Brain className="w-4 h-4" style={{ color: C.amber }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-bold text-foreground">AI Provider</p>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase"
                style={{ background: "rgba(148,163,184,0.10)", border: "1px solid rgba(148,163,184,0.18)", color: C.silver }}>
                Not Configured
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground/55 leading-relaxed">
              No AI provider configured — connect OpenAI, Anthropic, Gemini, or DeepSeek to enable real analysis. Queries below show placeholder responses only.
            </p>
            <Link href="/settings">
              <button className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1.5 rounded-lg transition-all"
                style={{ background: `${C.amber}12`, border: `1px solid ${C.amber}22`, color: C.amber }}>
                <Settings className="w-3 h-3" />
                Configure AI Provider
              </button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Quick compose */}
      <motion.div variants={cardV} className="rounded-2xl p-4"
        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-3.5 h-3.5" style={{ color: C.gold }} />
          <span className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: `${C.gold}AA` }}>Quick Compose</span>
        </div>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { handlePrompt(input); } }}
          placeholder="What is the bull thesis for $NVDA?"
          className="w-full rounded-xl px-3 py-2.5 text-sm bg-muted/40 border border-border/40 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/40 mb-3"
        />
        {/* Quick preset chips */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide mb-3">
          {PRESETS.slice(0, 3).map((p) => (
            <button key={p} onClick={() => handlePrompt(p)}
              className="flex-shrink-0 text-[10px] px-2.5 py-1.5 rounded-lg text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
              {p.slice(0, 30)}…
            </button>
          ))}
        </div>
        {/* Analyze CTA */}
        <button onClick={() => { if (input.trim()) handlePrompt(input); }}
          disabled={!input.trim()}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40 transition-all"
          style={{ background: `linear-gradient(135deg, ${C.gold} 0%, #B8860B 100%)`, color: "#0a0a0a" }}>
          <Send className="w-3.5 h-3.5" />
          Analyze
        </button>
      </motion.div>

      {/* Advisor modes */}
      <motion.div variants={cardV}>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: `${C.teal}15`, border: `1px solid ${C.teal}25` }}>
            <Brain className="w-3 h-3" style={{ color: C.teal }} />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${C.teal}AA` }}>Advisor Modes</span>
          <div className="flex-1 h-px" style={{ background: `linear-gradient(90deg, ${C.teal}20, transparent)` }} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {ADVISOR_MODES.map((mode) => (
            <motion.button
              key={mode.id}
              onClick={() => handleMode(mode)}
              whileTap={{ scale: 0.96 }}
              className="text-left p-3 rounded-2xl flex flex-col gap-2 cursor-pointer transition-all"
              style={{ background: `${mode.color}08`, border: `1px solid ${mode.color}18` }}
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ background: `${mode.color}15`, border: `1px solid ${mode.color}25` }}>
                <mode.icon className="w-4 h-4" style={{ color: mode.color }} />
              </div>
              <p className="text-xs font-semibold leading-tight" style={{ color: `${mode.color}DD` }}>
                {mode.label}
              </p>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Intelligence prompts */}
      <motion.div variants={cardV}>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: `${C.gold}15`, border: `1px solid ${C.gold}25` }}>
            <Zap className="w-3 h-3" style={{ color: C.gold }} />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${C.gold}AA` }}>Intelligence Prompts</span>
        </div>
        <div className="space-y-2">
          {PRESETS.map((p, i) => (
            <motion.button
              key={i}
              onClick={() => handlePrompt(p)}
              whileTap={{ scale: 0.98 }}
              className="w-full text-left flex items-center gap-2.5 p-3 rounded-xl transition-all"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              <ChevronRight className="w-3.5 h-3.5 flex-shrink-0 text-muted-foreground/30" />
              <span className="text-xs text-foreground/70 leading-relaxed">{p}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Research reports */}
      <motion.div variants={cardV}>
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: `${C.silver}12`, border: `1px solid ${C.silver}20` }}>
            <FileText className="w-3 h-3" style={{ color: C.silver }} />
          </div>
          <span className="text-[9px] font-bold uppercase tracking-[0.20em]" style={{ color: `${C.silver}AA` }}>Research Reports</span>
        </div>
        <div className="space-y-2">
          {REPORTS.map((r, i) => (
            <ReportCard key={i} r={r} i={i} onClick={() => handlePrompt(`Summarize the key points from: ${r.title}`)} />
          ))}
        </div>
      </motion.div>

      {/* Provider note */}
      <motion.div variants={cardV} className="rounded-xl p-3.5 flex items-start gap-2.5"
        style={{ background: "rgba(148,163,184,0.04)", border: "1px solid rgba(148,163,184,0.10)" }}>
        <Lock className="w-3.5 h-3.5 text-muted-foreground/30 flex-shrink-0 mt-0.5" />
        <p className="text-[10px] text-muted-foreground/40 leading-relaxed">
          All responses are simulated. Real AI analysis requires OpenAI, Anthropic, or Gemini configured in Settings → Provider Vault. No fabricated analysis is presented as real.
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Research page ────────────────────────────────────────────────────────
export default function Research() {
  const search = useSearch();
  const { messages, input, setInput, isTyping, send } = useChatState();
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sym = new URLSearchParams(search).get("symbol");
    if (sym) {
      const query = `What is the full analysis for $${sym}?`;
      send(query);
      chatRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [search]);

  // ── Mobile layout ────────────────────────────────────────────────────────────
  return (
    <div className="h-full overflow-y-auto page-safe-pb">

      {/* Mobile header */}
      <div className="md:hidden sticky top-0 z-10 px-4 py-3 flex items-center gap-3"
        style={{ background: "hsl(220 20% 3% / 0.96)", backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(212,175,55,0.08)" }}>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(212,175,55,0.12)", border: "1px solid rgba(212,175,55,0.22)" }}>
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display font-bold text-base text-foreground leading-tight">AI Research Terminal</p>
          <p className="text-[9px]" style={{ color: `${C.teal}80` }}>Meridian Intelligence · AI Lab</p>
        </div>
        <span className="text-[9px] font-bold px-2 py-1 rounded-full flex-shrink-0"
          style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.22)", color: C.amber }}>
          Founder Beta
        </span>
      </div>

      {/* Mobile body */}
      <div className="md:hidden px-4 py-4 h-[calc(100%-64px)] overflow-y-auto">
        <MobileAICommandCenter />
      </div>

      {/* Desktop layout (unchanged two-panel) */}
      <div className="hidden md:flex flex-col h-full px-6 py-6 gap-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex-shrink-0">
          <div className="flex items-center gap-3 mb-1">
            <TerminalSquare className="w-5 h-5 text-primary" />
            <h1 className="font-display text-3xl font-bold tracking-tight">AI Research Terminal</h1>
            <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold ml-1">
              Simulated
            </span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold ml-1">
              No AI Provider Configured
            </span>
          </div>
          <p className="text-muted-foreground text-sm ml-8">
            Ask about any stock, strategy, or market condition — responses are simulated until an AI provider is connected
          </p>
        </motion.div>

        <div className="flex gap-6 flex-1 min-h-0" ref={chatRef}>
          {/* Chat panel */}
          <div className="flex-1 flex flex-col glass-card overflow-hidden">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, i) => <Bubble key={i} msg={msg} />)}
              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-muted/50 rounded-xl px-4 py-3 flex items-center gap-1">
                    {[0, 1, 2].map((j) => (
                      <span key={j} className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                        style={{ animationDelay: `${j * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-2 px-4 py-2 border-t border-border/50 overflow-x-auto scrollbar-hide">
              {PRESETS.slice(0, 3).map((p) => (
                <button key={p} onClick={() => send(p)}
                  className="flex-shrink-0 text-[10px] px-2 py-1 rounded bg-muted/50 text-muted-foreground border border-border/50 hover:text-foreground hover:border-primary/30 transition-colors">
                  {p.slice(0, 40)}…
                </button>
              ))}
            </div>
            <div className="p-4 border-t border-border/50">
              <div className="flex gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  rows={2}
                  placeholder="Ask about any stock, strategy, or market condition… (Enter to send)"
                  className="flex-1 bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 resize-none font-sans"
                />
                <button onClick={() => send()} disabled={!input.trim() || isTyping}
                  className="px-4 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 flex-shrink-0">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Reports sidebar */}
          <div className="w-72 flex-shrink-0 space-y-4">
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-display font-semibold text-foreground">Research Reports</h3>
              </div>
              <div className="space-y-2">
                {REPORTS.map((r, i) => <ReportCard key={i} r={r} i={i} onClick={() => send(`Summarize: ${r.title}`)} />)}
              </div>
            </div>
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-display font-semibold text-foreground">Quick Analysis</h3>
              </div>
              <div className="space-y-1.5">
                {PRESETS.map((p, i) => (
                  <button key={i} onClick={() => send(p)}
                    className="w-full text-left text-xs p-2 rounded bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors border border-border/30">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
