import { useState, useEffect } from "react";
import { C } from "../theme";

export interface ToastData {
  msg: string;
  ok:  boolean;
  id:  number;
}

export function useToast() {
  const [toast, setToast] = useState<ToastData | null>(null);

  function showToast(msg: string, ok: boolean) {
    const id = Date.now();
    setToast({ msg, ok, id });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3400);
  }

  return { toast, showToast };
}

export function ToastBanner({ msg, ok }: { msg: string; ok: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 10); }, []);

  return (
    <div
      style={{
        position: "fixed", bottom: 90, left: "50%",
        transform: `translateX(-50%) translateY(${visible ? 0 : 80}px)`,
        zIndex: 999, maxWidth: "90vw",
        transition: "transform .35s cubic-bezier(.34,1.56,.64,1)",
        display: "flex", alignItems: "center", gap: 10,
        padding: "12px 22px",
        background:           ok ? "rgba(108,63,197,0.88)" : "rgba(200,40,40,0.88)",
        border:               `1px solid ${ok ? "rgba(180,122,255,0.4)" : "rgba(255,80,80,0.35)"}`,
        backdropFilter:       "blur(22px)",
        WebkitBackdropFilter: "blur(22px)",
        borderRadius: 14, fontSize: 14, fontWeight: 600,
        color:        ok ? C.yellow : "#ff9999",
        boxShadow:    "0 8px 32px rgba(0,0,0,0.4)",
        wordBreak:    "break-word",
      }}
    >
      <span>{ok ? "✦" : "⚠"}</span>
      <span>{msg}</span>
    </div>
  );
}
