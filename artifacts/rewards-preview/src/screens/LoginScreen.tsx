import { useState } from "react";
import { C, glassCard, yellowBtn, inputStyle } from "../theme";
import { register, signIn } from "../firebase";
import Orbs from "../components/Orbs";

export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [showPwd,    setShowPwd]    = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  async function handleSubmit() {
    setError("");
    if (!email.trim() || !password)  { setError("Please fill in all fields."); return; }
    if (password.length < 6)         { setError("Password must be at least 6 characters."); return; }

    setLoading(true);
    try {
      if (isRegister) await register(email.trim(), password);
      else            await signIn(email.trim(), password);
    } catch (e: any) {
      const code = e.code ?? "";
      if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential")
        setError("Invalid email or password.");
      else if (code === "auth/email-already-in-use")
        setError("An account with this email already exists.");
      else if (code === "auth/invalid-email")
        setError("Please enter a valid email address.");
      else if (code === "auth/weak-password")
        setError("Password must be at least 6 characters.");
      else
        setError(e.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        background: C.bg, color: "#fff", minHeight: "100dvh",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "40px 20px", position: "relative", overflow: "hidden",
      }}
    >
      <Orbs />

      <div
        style={{
          position: "relative", zIndex: 1,
          width: "100%", maxWidth: 420,
          ...glassCard({ padding: "36px 32px" }),
          boxShadow: "0 8px 60px rgba(108,63,197,0.35)",
        }}
      >
        {/* Logo */}
        <div
          style={{
            width: 52, height: 52, borderRadius: 16, marginBottom: 22,
            background: `linear-gradient(135deg, ${C.purple1}, ${C.purple2})`,
            display: "grid", placeItems: "center", fontSize: 24,
            boxShadow: `0 6px 24px rgba(108,63,197,0.5)`,
          }}
        >
          ✦
        </div>

        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: -0.5, margin: "0 0 6px" }}>
          {isRegister ? "Create account." : "Welcome back."}
        </h1>
        <p style={{ fontSize: 14, color: C.textMuted, margin: "0 0 28px" }}>
          {isRegister
            ? "Sign up to start earning points."
            : "Sign in to access your rewards."}
        </p>

        {/* Email */}
        <label style={{ display: "block", fontSize: 12, color: C.textMuted,
                        marginBottom: 7, letterSpacing: 0.3 }}>
          Email address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          style={{ ...inputStyle, marginBottom: 16 }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />

        {/* Password */}
        <label style={{ display: "block", fontSize: 12, color: C.textMuted,
                        marginBottom: 7, letterSpacing: 0.3 }}>
          Password
        </label>
        <div style={{ position: "relative", marginBottom: 20 }}>
          <input
            type={showPwd ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            style={{ ...inputStyle, paddingRight: 46 }}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          />
          <button
            onClick={() => setShowPwd((v) => !v)}
            style={{
              position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer",
              fontSize: 16, color: C.textMuted, padding: "4px 10px",
              fontFamily: "inherit",
            }}
          >
            {showPwd ? "🙈" : "👁"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              marginBottom: 16, padding: "10px 14px",
              background: "rgba(200,40,40,0.15)",
              border: "1px solid rgba(255,80,80,0.3)",
              borderRadius: 12, fontSize: 13, color: "#ff9999",
            }}
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{ ...yellowBtn, opacity: loading ? 0.7 : 1, marginBottom: 18 }}
          onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = C.yellowHover; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = C.yellow; }}
        >
          {loading ? "···" : isRegister ? "Create Account" : "Sign In"}
        </button>

        {/* Toggle */}
        <p style={{ textAlign: "center", fontSize: 13.5, color: C.textMuted, margin: 0 }}>
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <button
            onClick={() => { setIsRegister((v) => !v); setError(""); }}
            style={{
              background: "none", border: "none", color: "#fff",
              fontSize: 13.5, fontWeight: 800, cursor: "pointer", padding: 0,
              fontFamily: "inherit",
            }}
          >
            {isRegister ? "Sign In" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}
