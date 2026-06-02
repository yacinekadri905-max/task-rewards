import { useState } from "react";
import { C, glassCard, yellowBtn, inputStyle } from "../theme";
import { register, signIn, signInWithGoogle } from "../firebase";
import Orbs from "../components/Orbs";

export default function LoginScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [showPwd,    setShowPwd]    = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [error,      setError]      = useState("");

  async function handleGoogle() {
    setError("");
    setGoogleBusy(true);
    try {
      await signInWithGoogle();
    } catch (e: any) {
      if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") {
        setError(e.message ?? "Google sign-in failed.");
      }
    } finally {
      setGoogleBusy(false);
    }
  }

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
          disabled={loading || googleBusy}
          style={{ ...yellowBtn, opacity: loading ? 0.7 : 1, marginBottom: 16 }}
          onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = C.yellowHover; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = C.yellow; }}
        >
          {loading ? "···" : isRegister ? "Create Account" : "Sign In"}
        </button>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: 12, color: C.textDim, letterSpacing: 0.4 }}>OR</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
        </div>

        {/* Google Sign-In */}
        <button
          onClick={handleGoogle}
          disabled={googleBusy || loading}
          style={{
            width: "100%",
            padding: "13px 20px",
            borderRadius: 14,
            background: googleBusy ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.07)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "#fff",
            fontSize: 15,
            fontWeight: 700,
            fontFamily: "inherit",
            cursor: googleBusy || loading ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            marginBottom: 20,
            transition: "background .18s, border-color .18s",
            opacity: googleBusy ? 0.7 : 1,
          }}
          onMouseEnter={(e) => {
            if (!googleBusy && !loading)
              e.currentTarget.style.background = "rgba(255,255,255,0.12)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.07)";
          }}
        >
          {googleBusy ? (
            <span style={{ fontSize: 15 }}>···</span>
          ) : (
            <GoogleLogo />
          )}
          {googleBusy ? "Connecting…" : "Continue with Google"}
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

// ─── Google logo SVG ──────────────────────────────────────────────────────────

function GoogleLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#EA4335"
        d="M24 9.5c3.14 0 5.95 1.08 8.17 2.86l6.08-6.08C34.46 3.39 29.5 1.5 24 1.5
           11.52 1.5 1.5 11.52 1.5 24s10.02 22.5 22.5 22.5c12.36 0 20.5-8.68 20.5-20.88
           0-1.4-.13-2.75-.38-4.07H24V26h12.14c-.52 2.73-2.1 5.04-4.47 6.58l6.85 5.32
           C42.19 34.16 44.5 29.4 44.5 24c0-.83-.07-1.64-.19-2.43" />
      <path fill="#4285F4"
        d="M24 9.5c3.14 0 5.95 1.08 8.17 2.86l6.08-6.08C34.46 3.39 29.5 1.5 24 1.5
           11.52 1.5 1.5 11.52 1.5 24c0 5.45 1.94 10.44 5.13 14.32l7.03-5.46
           C11.7 30.62 10.5 27.44 10.5 24c0-7.46 6.04-13.5 13.5-13.5z" />
      <path fill="#FBBC05"
        d="M10.63 32.86A22.42 22.42 0 0 1 1.5 24c0-3.3.71-6.43 1.98-9.25l7.15 5.56
           A13.4 13.4 0 0 0 10.5 24c0 2.97.97 5.72 2.6 7.96l-2.47 .9z" />
      <path fill="#34A853"
        d="M24 46.5c5.5 0 10.46-1.88 14.31-5.11l-6.85-5.32A13.5 13.5 0 0 1 24 37.5
           c-5.42 0-10.06-3.18-12.28-7.79l-7.09 5.52C8.42 41.82 15.64 46.5 24 46.5z" />
    </svg>
  );
}
