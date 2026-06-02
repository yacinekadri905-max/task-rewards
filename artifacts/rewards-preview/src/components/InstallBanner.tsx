import { useEffect, useState } from "react";
import { C } from "../theme";

const DISMISSED_KEY = "cc_install_dismissed";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallBanner() {
  const [prompt,    setPrompt]    = useState<BeforeInstallPromptEvent | null>(null);
  const [visible,   setVisible]   = useState(false);
  const [installing, setInstalling] = useState(false);
  const [done,      setDone]      = useState(false);

  useEffect(() => {
    // Already dismissed or already installed as standalone
    if (
      localStorage.getItem(DISMISSED_KEY) ||
      window.matchMedia("(display-mode: standalone)").matches
    ) return;

    const handler = (e: Event) => {
      e.preventDefault();
      setPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // Hide if app gets installed mid-session
  useEffect(() => {
    const handler = () => setVisible(false);
    window.addEventListener("appinstalled", handler);
    return () => window.removeEventListener("appinstalled", handler);
  }, []);

  async function handleInstall() {
    if (!prompt) return;
    setInstalling(true);
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") {
        setDone(true);
        setTimeout(() => setVisible(false), 1800);
      }
    } finally {
      setInstalling(false);
      setPrompt(null);
    }
  }

  function handleDismiss() {
    localStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 76, // above bottom nav
        left: 16,
        right: 16,
        zIndex: 300,
        borderRadius: 20,
        padding: "16px 18px",
        background: "linear-gradient(135deg, rgba(45,17,89,0.96) 0%, rgba(26,10,46,0.98) 100%)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(108,63,197,0.45)",
        boxShadow: "0 8px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(108,63,197,0.15) inset",
        display: "flex",
        alignItems: "center",
        gap: 14,
        animation: "slideUp .28s cubic-bezier(0.34,1.56,0.64,1)",
      }}
    >
      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
      `}</style>

      {/* Icon */}
      <div
        style={{
          width: 48, height: 48, flexShrink: 0, borderRadius: 14,
          overflow: "hidden", border: "1px solid rgba(108,63,197,0.35)",
          boxShadow: "0 4px 14px rgba(108,63,197,0.4)",
        }}
      >
        <img src="/icons/icon-192.png" width={48} height={48} alt="Crystal Coin" />
      </div>

      {/* Text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 14.5, fontWeight: 800, color: "#fff", letterSpacing: -0.2 }}>
          {done ? "App installed! 🎉" : "Install Crystal Coin"}
        </p>
        {!done && (
          <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.5)", lineHeight: 1.3 }}>
            Add to home screen for the best experience
          </p>
        )}
      </div>

      {/* Buttons */}
      {!done && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <button
            onClick={handleDismiss}
            title="Dismiss"
            style={{
              width: 30, height: 30, borderRadius: 9,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.45)",
              fontSize: 16, cursor: "pointer",
              display: "grid", placeItems: "center",
              fontFamily: "inherit", lineHeight: 1,
              flexShrink: 0,
            }}
          >
            ×
          </button>

          <button
            onClick={handleInstall}
            disabled={installing}
            style={{
              padding: "8px 16px",
              borderRadius: 12,
              background: installing
                ? "rgba(245,197,24,0.5)"
                : `linear-gradient(135deg, ${C.yellow} 0%, #ffd740 100%)`,
              border: "none",
              color: "#000",
              fontSize: 13,
              fontWeight: 800,
              cursor: installing ? "not-allowed" : "pointer",
              fontFamily: "inherit",
              letterSpacing: 0.1,
              boxShadow: installing ? "none" : "0 4px 14px rgba(245,197,24,0.4)",
              transition: "all .18s",
              whiteSpace: "nowrap",
            }}
          >
            {installing ? "Opening…" : "Install"}
          </button>
        </div>
      )}
    </div>
  );
}
