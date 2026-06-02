import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useAuth } from "./contexts/AuthContext";
import { C } from "./theme";
import Orbs from "./components/Orbs";
import LoginScreen from "./screens/LoginScreen";
import MainApp     from "./screens/MainApp";
import AdminScreen from "./screens/AdminScreen";

export default function App() {
  const { user, isAdmin, loading } = useAuth();
  const [isAdmin_route]            = useRoute("/admin");
  const [, navigate]               = useLocation();

  // Redirect unauthenticated users away from admin
  useEffect(() => {
    if (!loading && isAdmin_route && !user) navigate("/");
  }, [loading, isAdmin_route, user]);

  if (loading) {
    return (
      <div style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: C.bg, color: "#fff", height: "100dvh",
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", overflow: "hidden",
      }}>
        <Orbs />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center" }}>
          <div style={{
            width: 52, height: 52, borderRadius: 16, margin: "0 auto 18px",
            background: `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`,
            display: "grid", placeItems: "center", fontSize: 24,
            boxShadow: `0 6px 24px rgba(108,63,197,0.5)`,
            animation: "pulse 1.4s ease-in-out infinite",
          }}>
            ✦
          </div>
          <p style={{ color: C.textMuted, fontSize: 14 }}>Loading…</p>
        </div>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; transform: scale(1); }
            50%       { opacity: 0.6; transform: scale(0.95); }
          }
        `}</style>
      </div>
    );
  }

  // Admin route
  if (isAdmin_route) {
    return <AdminScreen />;
  }

  // Not signed in → login
  if (!user) return <LoginScreen />;

  // Signed in → main app
  return <MainApp />;
}
