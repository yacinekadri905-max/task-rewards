export default function Orbs() {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
      {[
        { top: -160, left: -120, size: 540, color: "rgba(108,63,197,0.28)" },
        { bottom: -140, right: -100, size: 460, color: "rgba(155,93,229,0.18)" },
        { top: "40%", left: "50%", size: 300, color: "rgba(245,197,24,0.05)" },
      ].map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute", borderRadius: "50%", filter: "blur(80px)",
            width: o.size, height: o.size,
            top: (o as any).top, left: (o as any).left,
            bottom: (o as any).bottom, right: (o as any).right,
            background: `radial-gradient(circle, ${o.color}, transparent 70%)`,
            animation: `drift ${11 + i * 3}s ease-in-out ${i * -4}s infinite alternate`,
          }}
        />
      ))}
      <style>{`
        @keyframes drift {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(24px,34px) scale(1.08); }
        }
      `}</style>
    </div>
  );
}
