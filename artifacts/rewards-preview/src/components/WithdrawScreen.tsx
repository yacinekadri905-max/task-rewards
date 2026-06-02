import { useState } from "react";
import { C, glassCard, purpleCard, yellowBtn, inputStyle, gradientText } from "../theme";
import { useAuth } from "../contexts/AuthContext";
import { submitWithdrawal, POINTS_PER_DOLLAR, type WithdrawalMethod } from "../firebase";
import { useToast, ToastBanner } from "./Toast";

const METHODS: {
  id:    WithdrawalMethod;
  sub:   string;
  min:   number;
  Icon:  () => React.ReactElement;
}[] = [
  { id: "Binance",     sub: "Crypto · USDT",  min: 500, Icon: BinanceIcon    },
  { id: "PayPal",      sub: "Digital Wallet", min: 300, Icon: PayPalIcon     },
  { id: "Google Play", sub: "Gift Card",      min: 200, Icon: GooglePlayIcon },
];

export default function WithdrawScreen() {
  const { user, userDoc }                 = useAuth();
  const { toast, showToast }              = useToast();
  const [selected, setSelected]           = useState<WithdrawalMethod | null>(null);
  const [amount, setAmount]               = useState("");
  const [submitting, setSubmitting]       = useState(false);

  const points  = userDoc?.points ?? 0;
  const usd     = (points / POINTS_PER_DOLLAR).toFixed(2);

  async function handleRedeem() {
    if (!user) return;
    if (!selected) { showToast("Choose a withdrawal method.", false); return; }
    const num = Number(amount);
    const opt = METHODS.find((m) => m.id === selected)!;
    if (!amount || isNaN(num) || num <= 0) { showToast("Enter a valid point amount.", false); return; }
    if (num > points)   { showToast("Not enough points.", false); return; }
    if (num < opt.min)  { showToast(`Minimum ${opt.min} pts for ${opt.id}.`, false); return; }

    setSubmitting(true);
    try {
      await submitWithdrawal(user, num, selected);
      showToast(`Withdrawal request submitted! 🎉`, true);
      setAmount("");
      setSelected(null);
    } catch (e: any) {
      showToast(e.message ?? "Something went wrong.", false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ padding: "52px 20px 32px" }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px", ...gradientText }}>
        Withdraw
      </h2>
      <p style={{ fontSize: 13.5, color: C.textMuted, margin: "0 0 24px" }}>
        Redeem your points via your preferred method.
      </p>

      {/* Balance */}
      <div style={{ ...purpleCard({ padding: "22px 22px", marginBottom: 28 }) }}>
        <p style={{ fontSize: 11.5, letterSpacing: 0.8, color: C.textMuted,
                    textTransform: "uppercase", marginBottom: 8 }}>
          Available Balance
        </p>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 42, fontWeight: 800, letterSpacing: -1, color: C.yellow }}>
            {points.toLocaleString()}
          </span>
          <span style={{ fontSize: 15, color: C.textMuted }}>pts</span>
          <span style={{ fontSize: 13, color: C.textDim, marginLeft: 4 }}>
            (≈ ${usd})
          </span>
        </div>
      </div>

      {/* Method cards */}
      <p style={{ fontSize: 11.5, letterSpacing: 0.8, color: C.textMuted,
                  textTransform: "uppercase", marginBottom: 14 }}>
        Select Method
      </p>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 24 }}>
        {METHODS.map((m) => {
          const on = selected === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelected(on ? null : m.id)}
              style={{
                display: "flex", alignItems: "center", gap: 16,
                padding: "20px 20px", textAlign: "left", cursor: "pointer",
                background: on ? "rgba(108,63,197,0.22)" : "rgba(108,63,197,0.08)",
                backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)",
                border: `1px solid ${on ? C.purpleLight : C.glassBorder}`,
                borderRadius: 20, transition: "all .2s",
                boxShadow: on ? `0 0 0 1px rgba(108,63,197,0.2) inset` : "none",
                fontFamily: "inherit",
              }}
            >
              <div style={{
                width: 52, height: 52, flexShrink: 0, borderRadius: 14,
                background: on
                  ? `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`
                  : "rgba(108,63,197,0.2)",
                border: `1px solid ${on ? "transparent" : C.glassBorder}`,
                display: "grid", placeItems: "center",
                boxShadow: on ? `0 4px 16px rgba(108,63,197,0.4)` : "none",
                transition: "all .2s",
              }}>
                <m.Icon />
              </div>
              <div style={{ flex: 1, textAlign: "left" }}>
                <p style={{ fontSize: 17, fontWeight: 800, margin: 0, color: "#fff" }}>
                  {m.id}
                </p>
                <p style={{ fontSize: 12.5, color: C.textMuted, margin: "3px 0 0" }}>
                  {m.sub}
                </p>
              </div>
              <div style={{
                fontSize: 11, fontWeight: 700, flexShrink: 0,
                color: on ? C.yellow : C.textMuted,
                background: on ? "rgba(245,197,24,0.12)" : "rgba(108,63,197,0.18)",
                border: `1px solid ${on ? "rgba(245,197,24,0.3)" : C.glassBorder}`,
                borderRadius: 8, padding: "4px 10px",
                whiteSpace: "nowrap", transition: "all .2s",
              }}>
                min {m.min} pts
              </div>
            </button>
          );
        })}
      </div>

      {/* Amount */}
      <p style={{ fontSize: 11.5, letterSpacing: 0.8, color: C.textMuted,
                  textTransform: "uppercase", marginBottom: 10 }}>
        Amount (pts)
      </p>
      <input
        type="number"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder={`e.g. ${selected ? METHODS.find(m => m.id === selected)?.min ?? 200 : 200}`}
        style={{ ...inputStyle, marginBottom: 18 }}
      />

      <button
        onClick={handleRedeem}
        disabled={submitting}
        style={{ ...yellowBtn, opacity: submitting ? 0.7 : 1 }}
        onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.background = C.yellowHover; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = C.yellow; }}
      >
        {submitting ? "Processing…" : "Redeem Now"}
      </button>

      {/* Bilingual processing notice */}
      <div style={{
        marginTop: 20,
        padding: "14px 18px",
        borderRadius: 14,
        background: "rgba(108,63,197,0.10)",
        border: `1px solid rgba(108,63,197,0.22)`,
        textAlign: "center",
      }}>
        <p style={{
          margin: "0 0 6px",
          fontSize: 13.5,
          color: C.textMuted,
          lineHeight: 1.6,
          direction: "rtl",
          fontFamily: "inherit",
        }}>
          ملاحظة: قد تستغرق عملية مراجعة ومعالجة طلب السحب بعض الوقت. شكراً لصبرك.
        </p>
        <p style={{
          margin: 0,
          fontSize: 12.5,
          color: C.textDim,
          lineHeight: 1.6,
        }}>
          Note: Withdrawal processing and review may take some time. Thank you for your patience.
        </p>
      </div>

      {toast && <ToastBanner msg={toast.msg} ok={toast.ok} />}
    </div>
  );
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function BinanceIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 30 30" fill="none">
      <polygon points="15,3 18.5,6.5 11.8,13.2 8.3,9.7"   fill="#F5C518"/>
      <polygon points="21.7,9.3 25.2,12.8 11.8,26.2 8.3,22.7" fill="#F5C518"/>
      <polygon points="4.8,12.8 8.3,9.3 11.8,12.8 8.3,16.3"   fill="#F5C518"/>
      <polygon points="18.2,12.8 21.7,9.3 25.2,12.8 21.7,16.3" fill="#F5C518"/>
      <polygon points="8.3,16.3 11.8,12.8 18.2,19.2 14.7,22.7" fill="#F5C518"/>
    </svg>
  );
}

function PayPalIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 30 30" fill="none">
      <path d="M11 5h7.5c3.3 0 5.2 2 4.7 5.2-.7 4.3-3.4 5.8-7.3 5.8H14l-1.3 8H8.5L11 5z"
        fill="#009cde"/>
      <path d="M8.5 10h7.5c3.3 0 5.2 2 4.7 5.2-.7 4.3-3.4 5.8-7.3 5.8H11l-1.3 8H6L8.5 10z"
        fill="#003087" opacity="0.75"/>
    </svg>
  );
}

function GooglePlayIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 30 30" fill="none">
      <path d="M5 4.5l11.5 10.5L5 25.5V4.5z"           fill="#32BBFF"/>
      <path d="M5 4.5l11.5 10.5-3.8 3.8L5 4.5z"        fill="#00BEFF" opacity="0.7"/>
      <path d="M5 25.5l11.5-10.5 3.8 3.8L5 25.5z"      fill="#00D65A" opacity="0.85"/>
      <path d="M16.5 15L25 10l-2.7-1.6L16.5 15z"       fill="#FFBC00"/>
      <path d="M16.5 15l6-3.4L25 20 16.5 15z"          fill="#FF3A44"/>
    </svg>
  );
}
