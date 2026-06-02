import { C } from "../theme";

export type Tab = "home" | "tasks" | "withdraw";

function HomeIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M3 9.5L12 3l9 6.5V21H15v-5h-6v5H3V9.5z"
        fill={on ? C.yellow : "none"}
        stroke={on ? C.yellow : C.textMuted}
        strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function TasksIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="4" y="3" width="16" height="18" rx="3"
        stroke={on ? C.yellow : C.textMuted} strokeWidth="1.8" />
      <path d="M8 9h8M8 13h5" stroke={on ? C.yellow : C.textMuted}
        strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function WithdrawIcon({ on }: { on: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M12 17V7M8 11l4-4 4 4" stroke={on ? C.yellow : C.textMuted}
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 20h14" stroke={on ? C.yellow : C.textMuted}
        strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const ITEMS = [
  { id: "home"     as Tab, label: "Home",     Icon: HomeIcon     },
  { id: "tasks"    as Tab, label: "Tasks",    Icon: TasksIcon    },
  { id: "withdraw" as Tab, label: "Withdraw", Icon: WithdrawIcon },
];

export default function BottomNav({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
}) {
  return (
    <div
      style={{
        position: "relative", zIndex: 100, flexShrink: 0,
        display: "flex", justifyContent: "space-around", alignItems: "center",
        padding: "10px 16px 18px",
        background:           "rgba(13,10,26,0.92)",
        backdropFilter:       "blur(26px)",
        WebkitBackdropFilter: "blur(26px)",
        borderTop:            `1px solid ${C.glassBorder}`,
      }}
    >
      {ITEMS.map(({ id, label, Icon }) => {
        const on = active === id;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            style={{
              flex: 1, display: "flex", flexDirection: "column",
              alignItems: "center", gap: 5,
              background: "none", border: "none", cursor: "pointer", padding: "4px 0",
            }}
          >
            <Icon on={on} />
            <span
              style={{
                fontSize: 10.5, fontWeight: on ? 700 : 400,
                color: on ? C.yellow : C.textMuted,
                letterSpacing: 0.4, transition: "color .2s",
              }}
            >
              {label}
            </span>
            <span
              style={{
                width: on ? 18 : 0, height: 2, borderRadius: 2,
                background: C.yellow,
                transition: "width .25s ease",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}
