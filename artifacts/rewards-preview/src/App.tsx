import { useState, useEffect } from "react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const TASKS = [
  { id: 1, title: "Follow us on Twitter",      desc: "Follow our official account and stay updated with the latest news and drops.",    pts: 50  },
  { id: 2, title: "Watch the intro video",      desc: "Watch the 60-second product walkthrough to earn bonus points instantly.",         pts: 30  },
  { id: 3, title: "Complete your profile",      desc: "Add a display name and profile picture to unlock more tasks and rewards.",        pts: 20  },
  { id: 4, title: "Refer a friend",             desc: "Share your unique referral code. Earn 100 pts when they sign up and verify.",     pts: 100 },
  { id: 5, title: "Leave an app store review",  desc: "Share your experience — honest reviews help the community grow.",                 pts: 75  },
  { id: 6, title: "Join the Discord server",    desc: "Connect with members and get exclusive early-access rewards and announcements.",  pts: 40  },
];

const WITHDRAW_OPTIONS = [
  {
    id: "binance",
    label: "Binance",
    sublabel: "Crypto wallet",
    icon: "◈",
    min: 500,
    desc: "Withdraw directly to your Binance account as USDT.",
  },
  {
    id: "paypal",
    label: "PayPal",
    sublabel: "Digital payment",
    icon: "⬡",
    min: 300,
    desc: "Send rewards straight to your PayPal balance.",
  },
  {
    id: "google-play",
    label: "Google Play",
    sublabel: "Gift card",
    icon: "▷",
    min: 200,
    desc: "Redeem as a Google Play Store gift card code.",
  },
];

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab   = "home" | "tasks" | "withdraw";
type Toast = { msg: string; ok: boolean; id: number } | null;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const glass = (alpha = 0.05, blur = 20): React.CSSProperties => ({
  background:           `rgba(255,255,255,${alpha})`,
  backdropFilter:       `blur(${blur}px)`,
  WebkitBackdropFilter: `blur(${blur}px)`,
  border:               "1px solid rgba(255,255,255,0.11)",
  borderRadius:         24,
});

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab,     setTab]     = useState<Tab>("home");
  const [claimed, setClaimed] = useState<Set<number>>(new Set());
  const [points,  setPoints]  = useState(340);
  const [toast,   setToast]   = useState<Toast>(null);

  function showToast(msg: string, ok: boolean) {
    const id = Date.now();
    setToast({ msg, ok, id });
    setTimeout(() => setToast(t => t?.id === id ? null : t), 3000);
  }

  function claimTask(id: number, pts: number) {
    setTimeout(() => {
      setClaimed(prev => new Set([...prev, id]));
      setPoints(p => p + pts);
      showToast(`+${pts} pts earned!`, true);
    }, 900);
  }

  return (
    <div style={{
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: "#000", color: "#fff", height: "100dvh",
      display: "flex", flexDirection: "column", overflow: "hidden",
    }}>
      <Orbs />

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: "auto", position: "relative", zIndex: 1 }}>
        {tab === "home"     && <HomeScreen     points={points} claimed={claimed} total={TASKS.length} />}
        {tab === "tasks"    && <TasksScreen    points={points} claimed={claimed} onClaim={claimTask} />}
        {tab === "withdraw" && <WithdrawScreen points={points} onToast={showToast} />}
      </div>

      {/* Bottom nav */}
      <BottomNav active={tab} onChange={setTab} />

      {toast && <ToastBanner msg={toast.msg} ok={toast.ok} />}
    </div>
  );
}

// ─── Animated background orbs ─────────────────────────────────────────────────

function Orbs() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      {[
        { top: -140, left: -100, size: 500, opacity: 0.13 },
        { bottom: -120, right: -80, size: 440, opacity: 0.09 },
        { top: "45%", left: "55%", size: 280, opacity: 0.06 },
      ].map((o, i) => (
        <div key={i} style={{
          position: "absolute", borderRadius: "50%", filter: "blur(72px)",
          width: o.size, height: o.size,
          top: (o as any).top, left: (o as any).left,
          bottom: (o as any).bottom, right: (o as any).right,
          background: `radial-gradient(circle, rgba(255,255,255,${o.opacity}), transparent 70%)`,
          animation: `drift ${10 + i * 3}s ease-in-out ${i * -3}s infinite alternate`,
        }} />
      ))}
      <style>{`
        @keyframes drift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(20px,30px) scale(1.07); }
        }
      `}</style>
    </div>
  );
}

// ─── Bottom navigation ────────────────────────────────────────────────────────

const NAV_ITEMS: { id: Tab; label: string; icon: string }[] = [
  { id: "home",     label: "Home",     icon: "⌂" },
  { id: "tasks",    label: "Tasks",    icon: "✦" },
  { id: "withdraw", label: "Withdraw", icon: "⬆" },
];

function BottomNav({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <div style={{
      position: "relative", zIndex: 100,
      display: "flex", justifyContent: "space-around", alignItems: "center",
      padding: "10px 12px 18px",
      background:           "rgba(10,10,10,0.85)",
      backdropFilter:       "blur(24px)",
      WebkitBackdropFilter: "blur(24px)",
      borderTop:            "1px solid rgba(255,255,255,0.08)",
      flexShrink: 0,
    }}>
      {NAV_ITEMS.map(({ id, label, icon }) => {
        const on = active === id;
        return (
          <button key={id} onClick={() => onChange(id)} style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", gap: 4,
            background: "none", border: "none", cursor: "pointer",
            padding: "4px 0",
          }}>
            <span style={{
              fontSize: 22, lineHeight: 1,
              color: on ? "#fff" : "rgba(255,255,255,0.3)",
              transition: "color .2s, transform .2s",
              display: "block",
              transform: on ? "scale(1.15)" : "scale(1)",
            }}>{icon}</span>
            <span style={{
              fontSize: 11, fontWeight: on ? 700 : 400,
              color: on ? "#fff" : "rgba(255,255,255,0.3)",
              letterSpacing: 0.3, transition: "color .2s",
            }}>{label}</span>
            {on && (
              <span style={{
                width: 20, height: 2, borderRadius: 2,
                background: "#fff", display: "block", marginTop: 1,
              }} />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Home screen ─────────────────────────────────────────────────────────────

function HomeScreen({ points, claimed, total }:
  { points: number; claimed: Set<number>; total: number }) {

  const pct = Math.round((claimed.size / total) * 100);

  return (
    <div style={{ padding: "52px 20px 32px" }}>

      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>
          Good day 👋
        </p>
        <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, margin: 0 }}>
          Your Dashboard
        </h1>
      </div>

      {/* Points hero */}
      <div style={{
        ...glass(0.06, 22), borderRadius: 26, padding: "28px 24px", marginBottom: 18,
        background: "rgba(255,255,255,0.06)",
        boxShadow: "0 8px 48px rgba(0,0,0,0.5)",
      }}>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", letterSpacing: 1, marginBottom: 8 }}>
          TOTAL POINTS
        </p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 52, fontWeight: 800, letterSpacing: -1 }}>{points}</span>
          <span style={{ fontSize: 18, color: "rgba(255,255,255,0.45)" }}>pts</span>
        </div>
        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", marginTop: 6 }}>
          ≈ ${(points / 100).toFixed(2)} USD equivalent
        </p>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <StatCard label="Tasks Completed" value={`${claimed.size} / ${total}`} icon="✔" />
        <StatCard label="Referral Code"   value="WELCOME24"                    icon="⬡" mono />
      </div>

      {/* Progress */}
      <div style={{ ...glass(0.04, 16), borderRadius: 20, padding: "20px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between",
                      fontSize: 13, marginBottom: 10 }}>
          <span style={{ color: "rgba(255,255,255,0.5)" }}>Task progress</span>
          <span style={{ fontWeight: 700 }}>{pct}%</span>
        </div>
        <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 6, height: 6 }}>
          <div style={{
            width: `${pct}%`, height: "100%", borderRadius: 6,
            background: "linear-gradient(90deg,#fff,rgba(255,255,255,0.6))",
            transition: "width .5s ease",
          }} />
        </div>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 10 }}>
          Complete all tasks to unlock premium withdrawal tiers.
        </p>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, mono }:
  { label: string; value: string; icon: string; mono?: boolean }) {
  return (
    <div style={{ ...glass(0.05, 16), borderRadius: 18, padding: "18px 16px" }}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      <p style={{ fontSize: 20, fontWeight: 800, margin: "10px 0 4px",
                  fontFamily: mono ? "monospace" : "inherit",
                  letterSpacing: mono ? 1 : -0.5 }}>
        {value}
      </p>
      <p style={{ fontSize: 11.5, color: "rgba(255,255,255,0.38)", lineHeight: 1.4 }}>
        {label}
      </p>
    </div>
  );
}

// ─── Tasks screen ─────────────────────────────────────────────────────────────

function TasksScreen({ points, claimed, onClaim }:
  { points: number; claimed: Set<number>; onClaim: (id: number, pts: number) => void }) {

  return (
    <div style={{ padding: "52px 16px 28px" }}>
      {/* Header */}
      <div style={{ padding: "0 4px 24px" }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: 0 }}>
          Tasks
        </h2>
        <div style={{
          marginTop: 10, display: "inline-flex", alignItems: "center", gap: 6,
          ...glass(0.07, 10), borderRadius: 10, padding: "5px 12px",
        }}>
          <span style={{ fontSize: 13 }}>✦</span>
          <span style={{ fontSize: 13, fontWeight: 600 }}>{points} pts</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {TASKS.map(t => (
          <TaskCard key={t.id} task={t} claimed={claimed.has(t.id)} onClaim={onClaim} />
        ))}
      </div>
    </div>
  );
}

function TaskCard({ task, claimed, onClaim }:
  { task: typeof TASKS[0]; claimed: boolean; onClaim: (id: number, pts: number) => void }) {

  const [busy, setBusy] = useState(false);

  function handleClaim() {
    if (busy || claimed) return;
    setBusy(true);
    onClaim(task.id, task.pts);
    setTimeout(() => setBusy(false), 950);
  }

  return (
    <div style={{
      ...glass(claimed ? 0.025 : 0.05, 18),
      borderColor: claimed ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.10)",
      borderRadius: 20, padding: 20, opacity: claimed ? 0.65 : 1,
      transition: "opacity .3s",
    }}>
      <div style={{ display: "flex", alignItems: "flex-start",
                    justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
        <span style={{
          fontSize: 15.5, fontWeight: 600, letterSpacing: -0.15,
          color: claimed ? "rgba(255,255,255,0.4)" : "#fff",
          textDecoration: claimed ? "line-through" : "none",
        }}>
          {task.title}
        </span>
        <span style={{
          flexShrink: 0, padding: "3px 10px",
          background: claimed ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.08)",
          border: `1px solid ${claimed ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.14)"}`,
          borderRadius: 8, fontSize: 11.5, fontWeight: 700, letterSpacing: 0.3,
          color: claimed ? "rgba(255,255,255,0.3)" : "#fff",
          whiteSpace: "nowrap",
        }}>
          {claimed ? "✔ Done" : `+${task.pts} pts`}
        </span>
      </div>
      <p style={{
        fontSize: 13, lineHeight: 1.55, margin: "0 0 16px",
        color: claimed ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.42)",
      }}>
        {task.desc}
      </p>
      <button onClick={handleClaim} disabled={claimed || busy} style={{
        width: "100%", padding: "10px 0",
        background: "transparent",
        border: `1px solid ${(claimed || busy) ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.22)"}`,
        borderRadius: 12,
        color: (claimed || busy) ? "rgba(255,255,255,0.25)" : "#fff",
        fontSize: 13, fontWeight: 600, cursor: claimed ? "default" : "pointer",
        letterSpacing: 0.2, transition: "border-color .15s, color .15s",
      }}>
        {busy ? "···" : claimed ? "Claimed" : "Claim Reward"}
      </button>
    </div>
  );
}

// ─── Withdraw screen ──────────────────────────────────────────────────────────

function WithdrawScreen({ points, onToast }:
  { points: number; onToast: (msg: string, ok: boolean) => void }) {

  const [selected, setSelected] = useState<string | null>(null);
  const [amount,   setAmount]   = useState("");

  function handleRedeem() {
    if (!selected) { onToast("Pick a withdrawal method first.", false); return; }
    const opt = WITHDRAW_OPTIONS.find(o => o.id === selected)!;
    const num = Number(amount);
    if (!amount || isNaN(num) || num <= 0) { onToast("Enter a valid amount.", false); return; }
    if (num > points) { onToast("Not enough points.", false); return; }
    if (num < opt.min) { onToast(`Minimum ${opt.min} pts for ${opt.label}.`, false); return; }
    onToast(`Withdrawal to ${opt.label} submitted!`, true);
    setAmount("");
    setSelected(null);
  }

  return (
    <div style={{ padding: "52px 20px 32px" }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 4px" }}>
        Withdraw
      </h2>
      <p style={{ fontSize: 13.5, color: "rgba(255,255,255,0.38)", margin: "0 0 28px" }}>
        Redeem your points via your preferred method.
      </p>

      {/* Balance chip */}
      <div style={{
        ...glass(0.06, 20), borderRadius: 18, padding: "18px 20px", marginBottom: 26,
      }}>
        <p style={{ fontSize: 11.5, letterSpacing: 0.8, color: "rgba(255,255,255,0.38)",
                    textTransform: "uppercase", marginBottom: 6 }}>Available balance</p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 38, fontWeight: 800, letterSpacing: -1 }}>{points}</span>
          <span style={{ fontSize: 15, color: "rgba(255,255,255,0.4)" }}>pts</span>
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.28)", marginLeft: 4 }}>
            (≈ ${(points / 100).toFixed(2)})
          </span>
        </div>
      </div>

      {/* Options */}
      <p style={{ fontSize: 12, letterSpacing: 0.8, color: "rgba(255,255,255,0.35)",
                  textTransform: "uppercase", marginBottom: 14 }}>
        Select method
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 26 }}>
        {WITHDRAW_OPTIONS.map(opt => {
          const on = selected === opt.id;
          return (
            <button key={opt.id} onClick={() => setSelected(on ? null : opt.id)} style={{
              display: "flex", alignItems: "center", gap: 16,
              padding: "18px 20px", textAlign: "left", cursor: "pointer",
              background: on ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)",
              backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
              border: `1px solid ${on ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.10)"}`,
              borderRadius: 20, transition: "all .2s",
              boxShadow: on ? "0 0 0 1px rgba(255,255,255,0.08) inset" : "none",
            }}>
              {/* Icon */}
              <div style={{
                width: 46, height: 46, flexShrink: 0, borderRadius: 14,
                background: on ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)",
                border: `1px solid ${on ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.08)"}`,
                display: "grid", placeItems: "center", fontSize: 22,
                transition: "all .2s",
              }}>
                {opt.icon}
              </div>
              {/* Text */}
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 16, fontWeight: 700, color: "#fff", margin: 0 }}>
                  {opt.label}
                </p>
                <p style={{ fontSize: 12.5, color: "rgba(255,255,255,0.4)", margin: "3px 0 0" }}>
                  {opt.desc}
                </p>
              </div>
              {/* Min badge */}
              <div style={{
                flexShrink: 0, fontSize: 11, fontWeight: 600,
                color: on ? "#fff" : "rgba(255,255,255,0.3)",
                background: on ? "rgba(255,255,255,0.12)" : "transparent",
                border: `1px solid ${on ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.08)"}`,
                borderRadius: 8, padding: "3px 8px", transition: "all .2s",
                whiteSpace: "nowrap",
              }}>
                min {opt.min}
              </div>
            </button>
          );
        })}
      </div>

      {/* Amount input */}
      <p style={{ fontSize: 12, letterSpacing: 0.8, color: "rgba(255,255,255,0.35)",
                  textTransform: "uppercase", marginBottom: 10 }}>
        Amount (pts)
      </p>
      <div style={{ position: "relative", marginBottom: 18 }}>
        <input
          type="number"
          value={amount}
          onChange={e => setAmount(e.target.value)}
          placeholder="e.g. 200"
          style={{
            width: "100%", padding: "14px 18px", boxSizing: "border-box",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.13)",
            borderRadius: 16, color: "#fff", fontSize: 16, outline: "none",
          }}
        />
      </div>

      {/* Submit */}
      <button onClick={handleRedeem} style={{
        width: "100%", padding: "15px 0",
        background: "#fff", color: "#000",
        border: "none", borderRadius: 16,
        fontSize: 15.5, fontWeight: 700, letterSpacing: 0.4,
        cursor: "pointer",
      }}>
        Redeem Now
      </button>
    </div>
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
      padding: "12px 20px",
      background:           ok ? "rgba(255,255,255,0.09)" : "rgba(255,80,80,0.13)",
      border:               `1px solid ${ok ? "rgba(255,255,255,0.16)" : "rgba(255,80,80,0.28)"}`,
      backdropFilter:       "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      borderRadius: 14, fontSize: 14, fontWeight: 500,
      color: ok ? "#fff" : "#ff8888",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    }}>
      <span>{ok ? "✦" : "⚠"}</span>
      <span>{msg}</span>
    </div>
  );
}
