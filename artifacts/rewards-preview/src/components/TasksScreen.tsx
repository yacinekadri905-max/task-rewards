import { useState, useEffect } from "react";
import { C, glassCard, purpleCard, yellowBtn, inputStyle, gradientText } from "../theme";
import { getOfferwallUrl, setOfferwallUrl } from "../firebase";
import { useAuth } from "../contexts/AuthContext";

export default function TasksScreen() {
  const { isAdmin }              = useAuth();
  const [url, setUrl]            = useState("");
  const [editUrl, setEditUrl]    = useState("");
  const [editing, setEditing]    = useState(false);
  const [saving, setSaving]      = useState(false);
  const [loading, setLoading]    = useState(true);

  useEffect(() => {
    getOfferwallUrl().then((u) => {
      setUrl(u);
      setEditUrl(u);
      setLoading(false);
    });
  }, []);

  async function save() {
    setSaving(true);
    try {
      await setOfferwallUrl(editUrl.trim());
      setUrl(editUrl.trim());
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: "52px 20px 28px", display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px", ...gradientText }}>
          Tasks
        </h2>
        <p style={{ fontSize: 13.5, color: C.textMuted, margin: 0 }}>
          Complete offers and surveys to earn points.
        </p>
      </div>

      {/* Admin: URL config */}
      {isAdmin && (
        <div style={{ ...glassCard({ padding: "18px 20px" }) }}>
          <p style={{ fontSize: 12, color: C.purpleLight, letterSpacing: 0.8,
                      textTransform: "uppercase", marginBottom: 10, fontWeight: 700 }}>
            ⚙ Admin — Offerwall URL
          </p>
          {editing ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <input
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
                placeholder="https://offerwall.provider.com/embed?uid=..."
                style={{ ...inputStyle }}
              />
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={save}
                  disabled={saving}
                  style={{ ...yellowBtn, flex: 1, padding: "10px 0" }}
                >
                  {saving ? "Saving…" : "Save URL"}
                </button>
                <button
                  onClick={() => { setEditing(false); setEditUrl(url); }}
                  style={{
                    flex: 1, padding: "10px 0", background: "transparent",
                    border: `1px solid ${C.glassBorder}`, borderRadius: 12,
                    color: C.textMuted, cursor: "pointer", fontFamily: "inherit",
                    fontSize: 13, fontWeight: 600,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <p style={{
                flex: 1, fontSize: 12.5, color: url ? "#fff" : C.textMuted,
                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: 0,
              }}>
                {url || "No offerwall URL set yet."}
              </p>
              <button
                onClick={() => setEditing(true)}
                style={{
                  flexShrink: 0, background: "rgba(108,63,197,0.3)",
                  border: `1px solid ${C.glassBorder}`,
                  borderRadius: 10, padding: "6px 14px",
                  color: C.purpleLight, cursor: "pointer",
                  fontFamily: "inherit", fontSize: 12.5, fontWeight: 700,
                }}
              >
                {url ? "Edit" : "Set URL"}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Offerwall container */}
      {loading ? (
        <Placeholder text="Loading…" />
      ) : url ? (
        <div style={{
          ...glassCard({ padding: 0 }),
          overflow: "hidden", borderRadius: 20,
          height: "calc(100dvh - 300px)", minHeight: 340,
        }}>
          <iframe
            src={url}
            title="Offerwall"
            allow="autoplay; encrypted-media"
            style={{ width: "100%", height: "100%", border: "none", display: "block" }}
          />
        </div>
      ) : (
        <Placeholder
          text={
            isAdmin
              ? "Set an offerwall URL above to display tasks here."
              : "No tasks available yet. Check back soon!"
          }
        />
      )}
    </div>
  );
}

function Placeholder({ text }: { text: string }) {
  return (
    <div style={{
      ...purpleCard({ padding: "52px 24px" }),
      display: "flex", flexDirection: "column", alignItems: "center",
      gap: 16, textAlign: "center",
    }}>
      <div style={{
        width: 68, height: 68, borderRadius: 20,
        background: `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`,
        display: "grid", placeItems: "center", fontSize: 28,
        boxShadow: `0 8px 28px rgba(108,63,197,0.5)`,
      }}>
        ✦
      </div>
      <p style={{ fontSize: 15, fontWeight: 600, margin: 0, color: C.textMuted, maxWidth: 280 }}>
        {text}
      </p>
    </div>
  );
}
