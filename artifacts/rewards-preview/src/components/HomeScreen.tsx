import { useAuth } from "../contexts/AuthContext";
import { C, glassCard, purpleCard, gradientText } from "../theme";
import { POINTS_PER_DOLLAR } from "../firebase";

export default function HomeScreen() {
  const { userDoc, user } = useAuth();

  const points = userDoc?.points ?? 0;
  const usd    = (points / POINTS_PER_DOLLAR).toFixed(2);

  return (
    <div style={{ padding: "52px 20px 32px" }}>
      {/* Greeting */}
      <p style={{ fontSize: 13, color: C.textMuted, marginBottom: 4 }}>
        Good day 👋
      </p>
      <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px", ...gradientText }}>
        Your Dashboard
      </h1>
      <p style={{ fontSize: 12.5, color: C.textMuted, margin: "0 0 26px",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {user?.email}
      </p>

      {/* Points hero */}
      <div style={{ ...purpleCard({ padding: "28px 24px", marginBottom: 18 }) }}>
        <p style={{ fontSize: 11.5, letterSpacing: 1, color: C.textMuted,
                    textTransform: "uppercase", marginBottom: 8 }}>
          Total Points
        </p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 54, fontWeight: 800, letterSpacing: -1, color: C.yellow }}>
            {points.toLocaleString()}
          </span>
          <span style={{ fontSize: 18, color: C.textMuted }}>pts</span>
        </div>
        <p style={{ fontSize: 13, color: C.textMuted, marginTop: 6 }}>
          ≈ ${usd} USD &nbsp;·&nbsp; Rate: {POINTS_PER_DOLLAR} pts = $1
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
        <StatCard label="USD Value"     value={`$${usd}`}        icon="💵" />
        <StatCard label="Points Rate"   value="1000 = $1"        icon="⬡" mono />
      </div>

      {/* Info */}
      <div style={{ ...glassCard({ padding: "20px" }) }}>
        <p style={{ fontSize: 13.5, color: C.textMuted, lineHeight: 1.65, margin: 0 }}>
          Complete tasks to earn points. Redeem them via Binance, PayPal, or Google Play once you have enough.
        </p>
      </div>
    </div>
  );
}

function StatCard({
  label, value, icon, mono,
}: { label: string; value: string; icon: string; mono?: boolean }) {
  return (
    <div style={{ ...glassCard({ padding: "18px 16px" }) }}>
      <span style={{ fontSize: 20, color: C.purpleLight }}>{icon}</span>
      <p style={{
        fontSize: 20, fontWeight: 800, margin: "10px 0 4px",
        fontFamily: mono ? "monospace" : "inherit",
        letterSpacing: mono ? 1 : -0.5, color: "#fff",
      }}>
        {value}
      </p>
      <p style={{ fontSize: 11.5, color: C.textMuted, lineHeight: 1.4 }}>{label}</p>
    </div>
  );
}
