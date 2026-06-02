export const C = {
  bg:           "#0d0a1a",
  purple1:      "#6c3fc5",
  purple2:      "#9b5de5",
  purpleLight:  "#b47aff",
  yellow:       "#f5c518",
  yellowHover:  "#ffd740",
  glass:        "rgba(108,63,197,0.13)",
  glassBorder:  "rgba(155,93,229,0.22)",
  textMuted:    "rgba(255,255,255,0.38)",
  textDim:      "rgba(255,255,255,0.22)",
  error:        "#ff6b6b",
};

export const glassCard = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  background:           C.glass,
  backdropFilter:       "blur(22px)",
  WebkitBackdropFilter: "blur(22px)",
  border:               `1px solid ${C.glassBorder}`,
  borderRadius:         22,
  ...extra,
});

export const purpleCard = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  ...glassCard(),
  background:  `linear-gradient(135deg, rgba(108,63,197,0.35), rgba(155,93,229,0.18))`,
  boxShadow:   `0 8px 48px rgba(108,63,197,0.3)`,
  ...extra,
});

export const yellowBtn: React.CSSProperties = {
  background:    C.yellow,
  color:         "#000",
  border:        "none",
  borderRadius:  14,
  fontSize:      14.5,
  fontWeight:    800,
  letterSpacing: 0.3,
  cursor:        "pointer",
  padding:       "12px 0",
  width:         "100%",
  transition:    "background .15s",
};

export const ghostBtn: React.CSSProperties = {
  background:    "transparent",
  color:         "#fff",
  border:        `1px solid rgba(255,255,255,0.18)`,
  borderRadius:  12,
  fontSize:      13,
  fontWeight:    600,
  cursor:        "pointer",
  padding:       "9px 0",
  width:         "100%",
  transition:    "border-color .15s, color .15s",
};

export const inputStyle: React.CSSProperties = {
  width:         "100%",
  padding:       "13px 18px",
  background:    "rgba(255,255,255,0.05)",
  border:        `1px solid ${C.glassBorder}`,
  borderRadius:  14,
  color:         "#fff",
  fontSize:      14.5,
  outline:       "none",
  boxSizing:     "border-box" as const,
  fontFamily:    "inherit",
};

export const gradientText: React.CSSProperties = {
  background:              `linear-gradient(135deg, #fff 40%, #b47aff)`,
  WebkitBackgroundClip:    "text",
  WebkitTextFillColor:     "transparent",
};
