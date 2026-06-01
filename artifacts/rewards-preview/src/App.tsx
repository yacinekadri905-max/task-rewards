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

// ─── Types ────────────────────────────────────────────────────────────────────

type Screen = "login" | "tasks";
type Toast  = { msg: string; ok: boolean; id: number } | null;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const glass = (alpha = 0.05, blur = 20): React.CSSProperties => ({
  background:            `rgba(255,255,255,${alpha})`,
  backdropFilter:        `blur(${blur}px)`,
  WebkitBackdropFilter:  `blur(${blur}px)`,
  border:                "1px solid rgba(255,255,255,0.11)",
  borderRadius:          24,
});

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [screen,   setScreen]   = useState<Screen>("login");
  const [register, setRegister] = useState(false);
  const [claimed,  setClaimed]  = useState<Set<number>>(new Set());
  const [points,   setPoints]   = useState(340);
  const [toast,    setToast]    = useState<Toast>(null);
  const [loading,  setLoading]  = useState(false);

  function showToast(msg: string, ok: boolean) {
    const id = Date.now();
    setToast({ msg, ok, id });
    setTimeout(() => setToast(t => t?.id === id ? null : t), 3000);
  }

  function handleSignIn() {
    setLoading(true);
    setTimeout(() => { setLoading(false); setScreen("tasks"); }, 1100);
  }

  function claimTask(id: number, pts: number) {
    setTimeout(() => {
      setClaimed(prev => new Set([...prev, id]));
      setPoints(p => p + pts);
      showToast(`+${pts} pts earned!`, true);
    }, 900);
  }

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                  background: "#000", color: "#fff", minHeight: "100dvh", overflow: "hidden" }}>

      {/* Animated background orbs */}
      <Orbs />

      {/* Tab bar */}
      <TabBar active={screen} onChange={setScreen} />

      {screen === "login"
        ? <LoginScreen register={register} setRegister={setRegister}
                       loading={loading} onSubmit={handleSignIn} />
        : <TasksScreen points={points} claimed={claimed}
                       onClaim={claimTask} onSignOut={() => setScreen("login")} />}

      {/* Toast */}
      {toast && <ToastBanner msg={toast.msg} ok={toast.ok} />}
    </div>
  );
}

// ─── Orbs ─────────────────────────────────────────────────────────────────────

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
          top: o.top as any, left: o.left as any,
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

// ─── Tab bar ─────────────────────────────────────────────────────────────────

function TabBar({ active, onChange }: { active: Screen; onChange: (s: Screen) => void }) {
  return (
    <div style={{
      position: "fixed", top: 20, left: "50%", transform: "translateX(-50%)",
      zIndex: 100, display: "flex", gap: 4,
      ...glass(0.07, 16), borderRadius: 14, padding: 5,
      boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
    }}>
      {(["login","tasks"] as Screen[]).map(s => (
        <button key={s} onClick={() => onChange(s)} style={{
          border: active === s ? "1px solid rgba(255,255,255,0.14)" : "1px solid transparent",
          background: active === s ? "rgba(255,255,255,0.10)" : "transparent",
          color: active === s ? "#fff" : "rgba(255,255,255,0.38)",
          borderRadius: 10, padding: "7px 22px",
          fontSize: 13, fontWeight: 600, letterSpacing: 0.3,
          cursor: "pointer", transition: "all .2s",
        }}>
          {s === "login" ? "⬡  Login" : "✦  Tasks"}
        </button>
      ))}
    </div>
  );
}

// ─── Login screen ─────────────────────────────────────────────────────────────

function LoginScreen({ register, setRegister, loading, onSubmit }:
  { register: boolean; setRegister: (v: boolean) => void; loading: boolean; onSubmit: () => void }) {

  const [showPwd, setShowPwd] = useState(false);

  return (
    <div style={{
      position: "relative", zIndex: 1,
      minHeight: "100dvh", display: "flex",
      alignItems: "center", justifyContent: "center",
      padding: "80px 20px 40px",
    }}>
      <div style={{ width: "100%", maxWidth: 420, ...glass(0.05, 22),
                    borderRadius: 28, padding: "36px 32px",
                    boxShadow: "0 8px 60px rgba(0,0,0,0.55)" }}>

        {/* Icon */}
        <div style={{ width: 48, height: 48, ...glass(0.08, 8), borderRadius: 14,
                      display: "grid", placeItems: "center", fontSize: 22, marginBottom: 20 }}>
          ⬡
        </div>

        {/* Heading */}
        <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5, margin: "0 0 6px" }}>
          {register ? "Create account." : "Welcome back."}
        </h1>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.42)", margin: "0 0 28px" }}>
          {register ? "You need a referral code to join." : "Sign in to access your rewards."}
        </p>

        {/* Email */}
        <Field label="Email address" icon="✉">
          <input type="email" placeholder="you@example.com" style={inputStyle} />
        </Field>

        {/* Password */}
        <Field label="Password" icon="🔒" extra={
          <button onClick={() => setShowPwd(v => !v)} style={eyeBtn}>
            {showPwd ? "🙈" : "👁"}
          </button>
        }>
          <input type={showPwd ? "text" : "password"} placeholder="••••••••" style={inputStyle} />
        </Field>

        {/* Referral (register only) */}
        {register && (
          <Field label="Referral Code" icon="#">
            <input type="text" placeholder="e.g. WELCOME2024"
                   style={{ ...inputStyle, letterSpacing: 2, textTransform: "uppercase" }} />
          </Field>
        )}

        {/* Submit */}
        <button onClick={onSubmit} disabled={loading} style={{
          width: "100%", padding: "15px 0", marginTop: 8,
          background: loading ? "rgba(255,255,255,0.35)" : "#fff",
          color: "#000", border: "none", borderRadius: 14,
          fontSize: 15.5, fontWeight: 700, letterSpacing: 0.4,
          cursor: loading ? "default" : "pointer",
          transition: "opacity .15s",
        }}>
          {loading ? "···" : register ? "Create Account" : "Sign In"}
        </button>

        {/* Toggle */}
        <p style={{ textAlign: "center", fontSize: 13.5, color: "rgba(255,255,255,0.38)",
                    marginTop: 22, marginBottom: 0 }}>
          {register ? "Already have an account?" : "Don't have an account?"}
          {" "}
          <button onClick={() => setRegister(!register)} style={{
            background: "none", border: "none", color: "#fff",
            fontSize: 13.5, fontWeight: 700, cursor: "pointer", padding: 0,
          }}>
            {register ? "Sign In" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────

function Field({ label, icon, children, extra }:
  { label: string; icon: string; children: React.ReactNode; extra?: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12, color: "rgba(255,255,255,0.5)",
                      marginBottom: 7, letterSpacing: 0.3 }}>{label}</label>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        <span style={{ position: "absolute", left: 14, fontSize: 15,
                       color: "rgba(255,255,255,0.3)", pointerEvents: "none" }}>{icon}</span>
        {children}
        {extra && <div style={{ position: "absolute", right: 4 }}>{extra}</div>}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "13px 40px 13px 40px",
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.13)",
  borderRadius: 14, color: "#fff", fontSize: 14.5,
  outline: "none", boxSizing: "border-box",
};

const eyeBtn: React.CSSProperties = {
  background: "none", border: "none", cursor: "pointer",
  fontSize: 16, color: "rgba(255,255,255,0.35)", padding: "4px 8px",
};

// ─── Tasks screen ─────────────────────────────────────────────────────────────

function TasksScreen({ points, claimed, onClaim, onSignOut }:
  { points: number; claimed: Set<number>; onClaim: (id: number, pts: number) => void; onSignOut: () => void }) {

  return (
    <div style={{ position: "relative", zIndex: 1, minHeight: "100dvh" }}>

      {/* Header */}
      <div style={{ padding: "64px 24px 0", display: "flex",
                    alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5, margin: 0 }}>
            Rewards &amp; Tasks
          </h2>
          <div style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6,
                        ...glass(0.07, 10), borderRadius: 10, padding: "5px 12px" }}>
            <span style={{ fontSize: 14 }}>✦</span>
            <span style={{ fontSize: 13, fontWeight: 600 }}>{points} pts</span>
          </div>
        </div>
        <button onClick={onSignOut} title="Sign out" style={{
          background: "none", border: "none", color: "rgba(255,255,255,0.4)",
          fontSize: 20, cursor: "pointer", padding: 6, borderRadius: 8, marginTop: 4,
        }}>⎋</button>
      </div>

      {/* Task list */}
      <div style={{ padding: "28px 16px 60px", display: "flex", flexDirection: "column", gap: 14 }}>
        {TASKS.map(t => (
          <TaskCard key={t.id} task={t} claimed={claimed.has(t.id)} onClaim={onClaim} />
        ))}
      </div>
    </div>
  );
}

// ─── Task card ────────────────────────────────────────────────────────────────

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
      borderRadius: 20, padding: 20, opacity: claimed ? 0.7 : 1,
      transition: "opacity .3s",
    }}>
      {/* Title + badge row */}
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

      {/* Description */}
      <p style={{ fontSize: 13, color: claimed ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.42)",
                  lineHeight: 1.55, margin: "0 0 16px" }}>
        {task.desc}
      </p>

      {/* Claim button */}
      <button onClick={handleClaim} disabled={claimed || busy} style={{
        width: "100%", padding: "10px 0",
        background: "transparent",
        border: `1px solid ${(claimed || busy) ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.22)"}`,
        borderRadius: 12, color: (claimed || busy) ? "rgba(255,255,255,0.25)" : "#fff",
        fontSize: 13, fontWeight: 600, cursor: claimed ? "default" : "pointer",
        letterSpacing: 0.2, transition: "border-color .15s, color .15s",
      }}>
        {busy ? "···" : claimed ? "Claimed" : "Claim Reward"}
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
      position: "fixed", bottom: 28, left: "50%",
      transform: `translateX(-50%) translateY(${visible ? 0 : 80}px)`,
      zIndex: 999, whiteSpace: "nowrap", transition: "transform .35s cubic-bezier(.34,1.56,.64,1)",
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 20px",
      background:     ok ? "rgba(255,255,255,0.09)" : "rgba(255,80,80,0.13)",
      border:         `1px solid ${ok ? "rgba(255,255,255,0.16)" : "rgba(255,80,80,0.28)"}`,
      backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      borderRadius: 14, fontSize: 14, fontWeight: 500,
      color: ok ? "#fff" : "#ff8888",
      boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
    }}>
      <span>{ok ? "✦" : "⚠"}</span>
      <span>{msg}</span>
    </div>
  );
}
