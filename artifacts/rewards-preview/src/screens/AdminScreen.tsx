import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchAllUsers,
  fetchAllWithdrawals,
  updateWithdrawalStatus,
  signOut,
  type UserDoc,
  type WithdrawalDoc,
  type WithdrawalStatus,
  POINTS_PER_DOLLAR,
} from "../firebase";
import { C, glassCard, purpleCard, yellowBtn, gradientText } from "../theme";
import Orbs from "../components/Orbs";

type AdminTab = "users" | "withdrawals";

export default function AdminScreen() {
  const { user, isAdmin, loading } = useAuth();
  const [tab,         setTab]         = useState<AdminTab>("withdrawals");
  const [users,       setUsers]       = useState<UserDoc[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalDoc[]>([]);
  const [fetching,    setFetching]    = useState(true);
  const [error,       setError]       = useState("");
  const [actionId,    setActionId]    = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!isAdmin) return;
    load();
  }, [isAdmin, loading]);

  async function load() {
    setFetching(true);
    setError("");
    try {
      const [u, w] = await Promise.all([fetchAllUsers(), fetchAllWithdrawals()]);
      setUsers(u);
      setWithdrawals(w);
    } catch (e: any) {
      setError(e.message ?? "Failed to load data.");
    } finally {
      setFetching(false);
    }
  }

  async function handleAction(id: string, status: WithdrawalStatus) {
    setActionId(id);
    try {
      await updateWithdrawalStatus(id, status);
      setWithdrawals((prev) =>
        prev.map((w) => (w.id === id ? { ...w, status } : w)),
      );
    } finally {
      setActionId(null);
    }
  }

  if (loading) return <Splash text="Loading…" />;

  if (!user) {
    return (
      <Splash text="Not signed in.">
        <a href="/" style={{ color: C.yellow, marginTop: 16, display: "block" }}>
          Go to Login
        </a>
      </Splash>
    );
  }

  if (!isAdmin) {
    return (
      <Splash text="Access denied — admin only.">
        <button onClick={() => signOut()} style={{ ...yellowBtn, maxWidth: 200, marginTop: 16 }}>
          Sign Out
        </button>
      </Splash>
    );
  }

  const pending  = withdrawals.filter((w) => w.status === "pending").length;
  const approved = withdrawals.filter((w) => w.status === "approved").length;

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: C.bg, color: "#fff", minHeight: "100dvh",
        position: "relative", overflow: "hidden",
      }}
    >
      <Orbs />

      <div style={{ position: "relative", zIndex: 1, padding: "52px 20px 40px", maxWidth: 700, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 4px", ...gradientText }}>
              Admin Dashboard
            </h1>
            <p style={{ fontSize: 12.5, color: C.textMuted, margin: 0 }}>{user.email}</p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            <a
              href="/"
              style={{
                padding: "7px 14px", borderRadius: 10, fontSize: 12.5, fontWeight: 600,
                color: "#fff", background: "rgba(255,255,255,0.07)",
                border: `1px solid rgba(255,255,255,0.12)`, textDecoration: "none",
              }}
            >
              ← App
            </a>
            <button
              onClick={() => signOut()}
              style={{
                padding: "7px 14px", borderRadius: 10, fontSize: 12.5, fontWeight: 600,
                color: C.textMuted, background: "transparent",
                border: `1px solid rgba(255,255,255,0.1)`, cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Stat summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 26 }}>
          <MiniStat label="Total Users"    value={users.length.toString()}    />
          <MiniStat label="Pending"        value={pending.toString()}         accent={C.yellow} />
          <MiniStat label="Approved"       value={approved.toString()}        accent="#4ade80" />
        </div>

        {/* Tab pills */}
        <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
          {(["withdrawals", "users"] as AdminTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: "8px 20px", borderRadius: 12,
                background: tab === t ? `linear-gradient(135deg, ${C.purple1}, ${C.purple2})` : "rgba(108,63,197,0.1)",
                border: `1px solid ${tab === t ? "transparent" : C.glassBorder}`,
                color: tab === t ? "#fff" : C.textMuted,
                fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                fontFamily: "inherit", transition: "all .18s",
                textTransform: "capitalize",
              }}
            >
              {t}
              {t === "withdrawals" && pending > 0 && (
                <span style={{
                  marginLeft: 8, background: C.yellow, color: "#000",
                  fontSize: 10.5, fontWeight: 800, borderRadius: 6, padding: "1px 7px",
                }}>
                  {pending}
                </span>
              )}
            </button>
          ))}
          <button
            onClick={load}
            style={{
              marginLeft: "auto", padding: "8px 16px", borderRadius: 12,
              background: "transparent", border: `1px solid ${C.glassBorder}`,
              color: C.textMuted, fontSize: 12.5, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit",
            }}
          >
            ↻ Refresh
          </button>
        </div>

        {/* Content */}
        {error && (
          <div style={{ padding: "12px 16px", marginBottom: 18,
                        background: "rgba(200,40,40,0.15)", border: "1px solid rgba(255,80,80,0.3)",
                        borderRadius: 12, fontSize: 13.5, color: "#ff9999" }}>
            {error}
          </div>
        )}

        {fetching ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: C.textMuted, fontSize: 15 }}>
            Loading…
          </div>
        ) : tab === "withdrawals" ? (
          <WithdrawalsList
            withdrawals={withdrawals}
            actionId={actionId}
            onAction={handleAction}
          />
        ) : (
          <UsersList users={users} />
        )}
      </div>
    </div>
  );
}

// ─── Withdrawals list ─────────────────────────────────────────────────────────

function WithdrawalsList({
  withdrawals, actionId, onAction,
}: {
  withdrawals: WithdrawalDoc[];
  actionId: string | null;
  onAction: (id: string, status: WithdrawalStatus) => void;
}) {
  if (withdrawals.length === 0)
    return <Empty text="No withdrawal requests yet." />;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {withdrawals.map((w) => (
        <div key={w.id} style={{
          ...glassCard({ padding: "18px 20px" }),
          borderColor: w.status === "pending"  ? "rgba(245,197,24,0.25)"
                     : w.status === "approved" ? "rgba(74,222,128,0.25)"
                     :                           "rgba(255,107,107,0.25)",
        }}>
          {/* Row 1: email + method */}
          <div style={{ display: "flex", justifyContent: "space-between",
                        alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 700, overflow: "hidden",
                           textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
              {w.email}
            </span>
            <span style={{
              flexShrink: 0, fontSize: 11.5, fontWeight: 700, borderRadius: 8,
              padding: "3px 10px",
              background: w.status === "pending"  ? "rgba(245,197,24,0.15)"
                        : w.status === "approved" ? "rgba(74,222,128,0.15)"
                        :                           "rgba(255,107,107,0.15)",
              color: w.status === "pending"  ? C.yellow
                   : w.status === "approved" ? "#4ade80"
                   :                           C.error,
              border: `1px solid ${
                        w.status === "pending"  ? "rgba(245,197,24,0.3)"
                      : w.status === "approved" ? "rgba(74,222,128,0.3)"
                      :                           "rgba(255,107,107,0.3)"}`,
              textTransform: "capitalize",
            }}>
              {w.status}
            </span>
          </div>

          {/* Row 2: amount + method */}
          <div style={{ display: "flex", gap: 16, marginBottom: w.status === "pending" ? 14 : 0 }}>
            <Chip label="Points" value={w.points.toLocaleString()} />
            <Chip label="USD"    value={`$${(w.points / POINTS_PER_DOLLAR).toFixed(2)}`} />
            <Chip label="Via"    value={w.method} />
          </div>

          {/* Actions for pending */}
          {w.status === "pending" && (
            <div style={{ display: "flex", gap: 10 }}>
              <button
                disabled={actionId === w.id}
                onClick={() => onAction(w.id, "approved")}
                style={{
                  ...yellowBtn, flex: 1, padding: "9px 0", fontSize: 13,
                  opacity: actionId === w.id ? 0.6 : 1,
                }}
              >
                {actionId === w.id ? "···" : "✔ Approve"}
              </button>
              <button
                disabled={actionId === w.id}
                onClick={() => onAction(w.id, "rejected")}
                style={{
                  flex: 1, padding: "9px 0", fontSize: 13, fontWeight: 700,
                  background: "rgba(255,107,107,0.12)",
                  border: "1px solid rgba(255,107,107,0.3)",
                  borderRadius: 12, color: C.error, cursor: "pointer",
                  fontFamily: "inherit", opacity: actionId === w.id ? 0.6 : 1,
                }}
              >
                ✕ Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Users list ───────────────────────────────────────────────────────────────

function UsersList({ users }: { users: UserDoc[] }) {
  if (users.length === 0) return <Empty text="No users yet." />;

  const sorted = [...users].sort((a, b) => b.points - a.points);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {sorted.map((u, i) => (
        <div key={u.uid} style={{
          ...glassCard({ padding: "16px 20px" }),
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10, flexShrink: 0,
            background: i === 0
              ? `linear-gradient(135deg, ${C.yellow}, #ffd740)`
              : `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`,
            display: "grid", placeItems: "center",
            fontSize: 13, fontWeight: 800,
            color: i === 0 ? "#000" : "#fff",
          }}>
            {i + 1}
          </div>
          <div style={{ flex: 1, overflow: "hidden" }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {u.email}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 11.5, color: C.textMuted }}>
              UID: {u.uid.slice(0, 12)}…
            </p>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: C.yellow }}>
              {u.points.toLocaleString()}
            </p>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: C.textMuted }}>pts</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ fontSize: 10.5, color: C.textMuted, margin: "0 0 2px", letterSpacing: 0.4 }}>
        {label}
      </p>
      <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>{value}</p>
    </div>
  );
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{ ...glassCard({ padding: "14px 16px" }) }}>
      <p style={{ fontSize: 22, fontWeight: 800, margin: "0 0 4px",
                  color: accent ?? "#fff" }}>{value}</p>
      <p style={{ fontSize: 11.5, color: C.textMuted, margin: 0 }}>{label}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div style={{ textAlign: "center", padding: "60px 0", color: C.textMuted, fontSize: 15 }}>
      {text}
    </div>
  );
}

function Splash({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div style={{
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      background: C.bg, color: "#fff", minHeight: "100dvh",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: 16, position: "relative",
    }}>
      <Orbs />
      <p style={{ position: "relative", zIndex: 1, fontSize: 16, color: C.textMuted }}>
        {text}
      </p>
      {children && <div style={{ position: "relative", zIndex: 1 }}>{children}</div>}
    </div>
  );
}
