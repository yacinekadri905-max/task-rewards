import { useState } from "react";
import { C } from "../theme";
import { signOut } from "../firebase";
import Orbs from "../components/Orbs";
import BottomNav, { type Tab } from "../components/BottomNav";
import HomeScreen     from "../components/HomeScreen";
import TasksScreen    from "../components/TasksScreen";
import WithdrawScreen from "../components/WithdrawScreen";
import InstallBanner  from "../components/InstallBanner";
import { useAuth } from "../contexts/AuthContext";

export default function MainApp() {
  const [tab, setTab] = useState<Tab>("home");
  const { isAdmin }   = useAuth();

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: C.bg, color: "#fff", height: "100dvh",
        display: "flex", flexDirection: "column", overflow: "hidden",
      }}
    >
      <Orbs />

      {/* Sign-out + admin badge bar */}
      <div
        style={{
          position: "fixed", top: 0, right: 0, zIndex: 200,
          display: "flex", alignItems: "center", gap: 10, padding: "10px 16px",
        }}
      >
        {isAdmin && (
          <a
            href="/admin"
            style={{
              fontSize: 11.5, fontWeight: 700, color: C.yellow,
              background: "rgba(245,197,24,0.12)",
              border: "1px solid rgba(245,197,24,0.28)",
              borderRadius: 8, padding: "4px 10px",
              textDecoration: "none", letterSpacing: 0.4,
            }}
          >
            ⚙ Admin
          </a>
        )}
        <button
          onClick={() => signOut()}
          title="Sign out"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: `1px solid rgba(255,255,255,0.12)`,
            borderRadius: 8, padding: "5px 11px",
            color: C.textMuted, cursor: "pointer",
            fontSize: 12.5, fontWeight: 600, fontFamily: "inherit",
          }}
        >
          Sign out
        </button>
      </div>

      <div style={{ flex: 1, overflowY: "auto", position: "relative", zIndex: 1 }}>
        {tab === "home"     && <HomeScreen />}
        {tab === "tasks"    && <TasksScreen />}
        {tab === "withdraw" && <WithdrawScreen />}
      </div>

      <BottomNav active={tab} onChange={setTab} />
      <InstallBanner />
    </div>
  );
}
