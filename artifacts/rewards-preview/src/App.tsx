import { useState, useEffect } from "react";

// ─── Theme ────────────────────────────────────────────────────────────────────

const C = {
  bg:           "#0d0a1a",
  purple1:      "#6c3fc5",
  purple2:      "#9b5de5",
  purpleLight:  "#b47aff",
  yellow:       "#f5c518",
  yellowHover:  "#ffd740",
  glass:        "rgba(108,63,197,0.13)",
  glassBorder:  "rgba(155,93,229,0.22)",
  textMuted:    "rgba(255,255,255,0.38)",
  textDim:      "rgba(255,255,255,0.22)",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const glassCard = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  background:           C.glass,
  backdropFilter:       "blur(22px)",
  WebkitBackdropFilter: "blur(22px)",
  border:               `1px solid ${C.glassBorder}`,
  borderRadius:         22,
  ...extra,
});

const yellowBtn: React.CSSProperties = {
  background:   C.yellow,
  color:        "#000",
  border:       "none",
  borderRadius: 14,
  fontSize:     14.5,
  fontWeight:   800,
  letterSpacing: 0.3,
  cursor:       "pointer",
  padding:      "12px 0",
  width:        "100%",
  transition:   "background .15s",
};

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab   = "home" | "tasks" | "withdraw";
type Toast = { msg: string; ok: boolean; id: number } | null;

// ─── Withdraw methods ─────────────────────────────────────────────────────────

const WITHDRAW_METHODS = [
  {
    id:      "binance",
    label:   "Binance",
    sub:     "Crypto · USDT",
    min:     500,
    Icon:    BinanceIcon,
  },
  {
    id:      "paypal",
    label:   "PayPal",
    sub:     "Digital Wallet",
    min:     300,
    Icon:    PayPalIcon,
  },
  {
    id:      "google-play",
    label:   "Google Play",
    sub:     "Gift Card",
    min:     200,
    Icon:    GooglePlayIcon,
  },
];

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab,    setTab]    = useState<Tab>("home");
  const [points, setPoints] = useState(340);
  const [toast,  setToast]  = useState<Toast>(null);

  function showToast(msg: string, ok: boolean) {
    const id = Date.now();
    setToast({ msg, ok, id });
    setTimeout(() => setToast(t => t?.id === id ? null : t), 3200);
  }

  return (
    <div style={{
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: C.bg, color: "#fff", height: "100dvh",
      display: "flex", flexDirection: "column", overflow: "hidden",
    }}>
      <Orbs />

      <div style={{ flex: 1, overflowY: "auto", position: "relative", zIndex: 1 }}>
        {tab === "home"     && <HomeScreen     points={points} />}
        {tab === "tasks"    && <TasksScreen    />}
        {tab === "withdraw" && <WithdrawScreen points={points} onToast={showToast} />}
      </div>

      <BottomNav active={tab} onChange={setTab} />
      {toast && <ToastBanner msg={toast.msg} ok={toast.ok} />}
    </div>
  );
}

// ─── Background orbs ──────────────────────────────────────────────────────────

function Orbs() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      {[
        { top: -160, left: -120, size: 540, color: "rgba(108,63,197,0.28)" },
        { bottom: -140, right: -100, size: 460, color: "rgba(155,93,229,0.18)" },
        { top: "40%", left: "50%", size: 300, color: "rgba(245,197,24,0.06)" },
      ].map((o, i) => (
        <div key={i} style={{
          position: "absolute", borderRadius: "50%", filter: "blur(80px)",
          width: o.size, height: o.size,
          top: (o as any).top, left: (o as any).left,
          bottom: (o as any).bottom, right: (o as any).right,
          background: `radial-gradient(circle, ${o.color}, transparent 70%)`,
          animation: `drift ${11 + i * 3}s ease-in-out ${i * -4}s infinite alternate`,
        }} />
      ))}
      <style>{`
        @keyframes drift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(24px,34px) scale(1.08); }
        }
      `}</style>
    </div>
  );
}

// ─── Bottom navigation ────────────────────────────────────────────────────────

const NAV_ITEMS: { id: Tab; label: string; Icon: (on: boolean) => React.ReactNode }[] = [
  { id: "home",     label: "Home",     Icon: (on) => <HomeNavIcon     on={on} /> },
  { id: "tasks",    label: "Tasks",    Icon: (on) => <TasksNavIcon    on={on} /> },
  { id: "withdraw", label: "Withdraw", Icon: (on) => <WithdrawNavIcon on={on} /> },
];

function BottomNav({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <div style={{
      position: "relative", zIndex: 100, flexShrink: 0,
      display: "flex", justifyContent: "space-around", alignItems: "center",
      padding: "10px 16px 18px",
      background:           "rgba(13,10,26,0.88)",
      backdropFilter:       "blur(26px)",
      WebkitBackdropFilter: "blur(26px)",
      borderTop:            `1px solid ${C.glassBorder}`,
    }}>
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const on = active === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", gap: 5,
            background: "none", border: "none", cursor: "pointer", padding: "4px 0",
          }}>
            {Icon(on)}
            <span style={{
              fontSize: 10.5, fontWeight: on ? 700 : 400,
              color: on ? C.yellow : C.textMuted,
              letterSpacing: 0.4, transition: "color .2s",
            }}>{label}</span>
            <span style={{
              width: on ? 18 : 0, height: 2, borderRadius: 2,
              background: C.yellow, display: "block",
              transition: "width .25s ease",
            }} />
          </button>
        );
      })}
    </div>
  );
}

// ─── Home screen ─────────────────────────────────────────────────────────────

function HomeScreen({ points }: { points: number }) {
  return (
    <div style={{ padding: "52px 20px 32px" }}>
      {/* Greeting */}
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 4 }}>Good day 👋</p>
      <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 28px",
                   background: `linear-gradient(135deg, #fff 40%, ${C.purpleLight})`,
                   WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
        Your Dashboard
      </h1>

      {/* Points hero */}
      <div style={{
        ...glassCard({ padding: "28px 24px", marginBottom: 18 }),
        background: `linear-gradient(135deg, rgba(108,63,197,0.35), rgba(155,93,229,0.18))`,
        boxShadow: `0 8px 48px rgba(108,63,197,0.3)`,
      }}>
        <p style={{ fontSize: 11.5, letterSpacing: 1, color: C.textMuted,
                    textTransform: "uppercase", marginBottom: 8 }}>Total Points</p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 54, fontWeight: 800, letterSpacing: -1,
                         color: C.yellow }}>{points}</span>
          <span style={{ fontSize: 18, color: C.textMuted }}>pts</span>
        </div>
        <p style={{ fontSize: 13, color: C.textMuted, marginTop: 6 }}>
          ≈ ${(points / 100).toFixed(2)} USD equivalent
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <StatCard label="Referral Code"  value="WELCOME24"  icon="⬡" mono />
        <StatCard label="Tasks Done"     value="0 / 0"       icon="✔" />
      </div>

      {/* CTA */}
      <div style={{ ...glassCard({ padding: "20px" }) }}>
        <p style={{ fontSize: 13.5, color: C.textMuted, lineHeight: 1.6, margin: 0 }}>
          Complete tasks to earn points and redeem them via Binance, PayPal, or Google Play.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, mono }:
  { label: string; value: string; icon: string; mono?: boolean }) {
  return (
    <div style={{ ...glassCard({ padding: "18px 16px" }) }}>
      <span style={{ fontSize: 20, color: C.purpleLight }}>{icon}</span>
      <p style={{
        fontSize: 20, fontWeight: 800, margin: "10px 0 4px",
        fontFamily: mono ? "monospace" : "inherit",
        letterSpacing: mono ? 1 : -0.5,
        color: "#fff",
      }}>
        {value}
      </p>
      <p style={{ fontSize: 11.5, color: C.textMuted, lineHeight: 1.4 }}>{label}</p>
    </div>
  );
}

// ─── Tasks screen — intentionally empty ──────────────────────────────────────

function TasksScreen() {
  return (
    <div style={{ padding: "52px 20px 32px" }}>
      <h2 style={{
        fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px",
        background: `linear-gradient(135deg, #fff 40%, ${C.purpleLight})`,
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>
        Tasks
      </h2>
      <p style={{ fontSize: 13.5, color: C.textMuted, margin: "0 0 40px" }}>
        Earn points by completing available tasks.
      </p>

      {/* Empty state */}
      <div style={{
        ...glassCard({ padding: "48px 24px" }),
        display: "flex", flexDirection: "column", alignItems: "center", gap: 16,
        textAlign: "center",
        background: `linear-gradient(135deg, rgba(108,63,197,0.10), rgba(155,93,229,0.06))`,
      }}>
        <div style={{
          width: 68, height: 68, borderRadius: 20,
          background: `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`,
          display: "grid", placeItems: "center", fontSize: 28,
          boxShadow: `0 8px 28px rgba(108,63,197,0.5)`,
        }}>
          ✦
        </div>
        <div>
          <p style={{ fontSize: 17, fontWeight: 700, margin: "0 0 6px" }}>
            No tasks yet
          </p>
          <p style={{ fontSize: 13.5, color: C.textMuted, lineHeight: 1.6, maxWidth: 260 }}>
            New tasks will appear here once they are published. Check back soon!
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Withdraw screen ──────────────────────────────────────────────────────────

function WithdrawScreen({ points, onToast }:
  { points: number; onToast: (msg: string, ok: boolean) => void }) {

  function handleWithdraw(label: string, min: number) {
    if (points < min) {
      onToast(`Need at least ${min} pts for ${label}.`, false);
      return;
    }
    onToast(`${label} withdrawal submitted! 🎉`, true);
  }

  return (
    <div style={{ padding: "52px 20px 32px" }}>
      <h2 style={{
        fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px",
        background: `linear-gradient(135deg, #fff 40%, ${C.purpleLight})`,
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>
        Withdraw
      </h2>
      <p style={{ fontSize: 13.5, color: C.textMuted, margin: "0 0 28px" }}>
        Redeem your points via your preferred method.
      </p>

      {/* Balance chip */}
      <div style={{
        ...glassCard({ padding: "22px 22px", marginBottom: 30 }),
        background: `linear-gradient(135deg, rgba(108,63,197,0.35), rgba(155,93,229,0.18))`,
        boxShadow: `0 6px 36px rgba(108,63,197,0.28)`,
      }}>
        <p style={{ fontSize: 11.5, letterSpacing: 0.8, color: C.textMuted,
                    textTransform: "uppercase", marginBottom: 8 }}>Available Balance</p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: -1,
                         color: C.yellow }}>{points}</span>
          <span style={{ fontSize: 15, color: C.textMuted }}>pts</span>
          <span style={{ fontSize: 13, color: C.textDim, marginLeft: 4 }}>
            (≈ ${(points / 100).toFixed(2)})
          </span>
        </div>
      </div>

      {/* Method cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {WITHDRAW_METHODS.map(({ id, label, sub, min, Icon }) => (
          <div key={id} style={{
            ...glassCard({ padding: "22px 20px" }),
            background: `linear-gradient(135deg, rgba(108,63,197,0.16), rgba(155,93,229,0.08))`,
            boxShadow: `0 4px 28px rgba(108,63,197,0.18)`,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
              {/* Service icon */}
              <div style={{
                width: 56, height: 56, borderRadius: 16, flexShrink: 0,
                background: `linear-gradient(135deg, rgba(108,63,197,0.35), rgba(155,93,229,0.25))`,
                border: `1px solid rgba(155,93,229,0.3)`,
                display: "grid", placeItems: "center",
                boxShadow: `0 4px 16px rgba(108,63,197,0.3)`,
              }}>
                <Icon />
              </div>
              {/* Name + sub */}
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 18, fontWeight: 800, margin: 0, color: "#fff" }}>
                  {label}
                </p>
                <p style={{ fontSize: 12.5, color: C.textMuted, margin: "3px 0 0" }}>
                  {sub}
                </p>
              </div>
              {/* Min badge */}
              <div style={{
                fontSize: 11, fontWeight: 700,
                color: C.purpleLight,
                background: "rgba(108,63,197,0.22)",
                border: `1px solid rgba(155,93,229,0.25)`,
                borderRadius: 8, padding: "4px 10px",
                whiteSpace: "nowrap",
              }}>
                min {min} pts
              </div>
            </div>

            {/* Yellow withdraw button */}
            <button
              style={yellowBtn}
              onClick={() => handleWithdraw(label, min)}
              onMouseEnter={e => (e.currentTarget.style.background = C.yellowHover)}
              onMouseLeave={e => (e.currentTarget.style.background = C.yellow)}
            >
              Withdraw via {label}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Service icons (inline SVG) ───────────────────────────────────────────────

function BinanceIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <polygon points="15,3 18.5,6.5 11.8,13.2 8.3,9.7" fill="#F5C518"/>
      <polygon points="21.7,9.3 25.2,12.8 11.8,26.2 8.3,22.7" fill="#F5C518"/>
      <polygon points="4.8,12.8 8.3,9.3 11.8,12.8 8.3,16.3" fill="#F5C518"/>
      <polygon points="18.2,12.8 21.7,9.3 25.2,12.8 21.7,16.3" fill="#F5C518"/>
      <polygon points="8.3,16.3 11.8,12.8 18.2,19.2 14.7,22.7" fill="#F5C518"/>
    </svg>
  );
}

function PayPalIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <path d="M11 5h7.5c3.3 0 5.2 2 4.7 5.2-.7 4.3-3.4 5.8-7.3 5.8H14l-1.3 8H8.5L11 5z"
            fill="#009cde"/>
      <path d="M8.5 10h7.5c3.3 0 5.2 2 4.7 5.2-.7 4.3-3.4 5.8-7.3 5.8H11l-1.3 8H6L8.5 10z"
            fill="#012169" opacity="0.6"/>
    </svg>
  );
}

function GooglePlayIcon() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
      <path d="M5 4.5l11.5 10.5L5 25.5V4.5z" fill="#32BBFF"/>
      <path d="M5 4.5l11.5 10.5-3.8 3.8L5 4.5z" fill="#00BEFF" opacity="0.7"/>
      <path d="M5 25.5l11.5-10.5 3.8 3.8L5 25.5z" fill="#00D65A" opacity="0.85"/>
      <path d="M16.5 15L25 10l-2.7-1.6L16.5 15z" fill="#FFBC00"/>
      <path d="M16.5 15l6-3.4L25 20 16.5 15z" fill="#FF3A44"/>
    </svg>
  );
}

// ─── Nav icons ────────────────────────────────────────────────────────────────

function HomeNavIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 9.5L12 3l9 6.5V21H15v-5h-6v5H3V9.5z"
            fill={on ? C.yellow : "none"}
            stroke={on ? C.yellow : C.textMuted}
            strokeWidth="1.8" strokeLinejoin="round"/>
    </svg>
  );
}

function TasksNavIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="3" width="16" height="18" rx="3"
            stroke={on ? C.yellow : C.textMuted} strokeWidth="1.8"/>
      <path d="M8 9h8M8 13h5" stroke={on ? C.yellow : C.textMuted}
            strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

function WithdrawNavIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 17V7M8 11l4-4 4 4" stroke={on ? C.yellow : C.textMuted}
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 20h14" stroke={on ? C.yellow : C.textMuted}
            strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────

function ToastBanner({ msg, ok }: { msg: string; ok: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 10); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 90, left: "50%",
      transform: `translateX(-50%) translateY(${visible ? 0 : 80}px)`,
      zIndex: 999, whiteSpace: "nowrap",
      transition: "transform .35s cubic-bezier(.34,1.56,.64,1)",
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 22px",
      background: ok
        ? "rgba(108,63,197,0.85)"
        : "rgba(200,40,40,0.85)",
      border: `1px solid ${ok ? "rgba(180,122,255,0.4)" : "rgba(255,80,80,0.35)"}`,
      backdropFilter: "blur(22px)", WebkitBackdropFilter: "blur(22px)",
      borderRadius: 14, fontSize: 14, fontWeight: 600,
      color: ok ? C.yellow : "#ff9999",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    }}>
      <span>{ok ? "✦" : "⚠"}</span>
      <span>{msg}</span>
    </div>
  );
}
