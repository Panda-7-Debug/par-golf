"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { IconHome, IconClock, IconBag, IconPlus } from "@/components/icons";

export type TabId = "dashboard" | "history" | "bag" | "add";

interface Item {
  id: TabId;
  label: string;
  href: string;
  Icon: typeof IconHome;
  primary?: boolean;
}

const items: Item[] = [
  { id: "dashboard", label: "Home", href: "/", Icon: IconHome },
  { id: "history", label: "History", href: "/history", Icon: IconClock },
  { id: "bag", label: "Bag", href: "/bag", Icon: IconBag },
  { id: "add", label: "Add", href: "/add", Icon: IconPlus, primary: true },
];

export function ParTabBar({ current }: { current: TabId | null }) {
  const t = useTheme();
  const router = useRouter();
  return (
    <div
      style={{
        borderTop: `1px solid ${t.hairline}`,
        background: t.bg,
        // Belt-and-suspenders: an inset shadow on the top edge covers any
        // sub-pixel gap iOS might leave between the scroll area and the bar.
        boxShadow: `inset 0 1px 0 ${t.bg}`,
        paddingTop: 8,
        // Respect the iOS home indicator: contents sit above the safe-area
        // inset, the bar's bg extends all the way to the screen bottom.
        paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 10px)",
        display: "flex",
        justifyContent: "space-around",
        flexShrink: 0,
        position: "relative",
      }}
    >
      {items.map((it) => {
        const active = it.id === current;
        const isPrimary = it.primary;
        return (
          <button
            key={it.id}
            onClick={() => router.push(it.href)}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              padding: "4px 16px",
              flex: 1,
              minWidth: 0,
              color: active ? t.accent : isPrimary ? t.text : t.text2,
              fontFamily: "inherit",
            }}
          >
            {isPrimary ? (
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 999,
                  background: t.accent,
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: -2,
                }}
              >
                <it.Icon size={22} strokeWidth={2.2} />
              </div>
            ) : (
              <it.Icon size={22} strokeWidth={active ? 2 : 1.7} />
            )}
            {!isPrimary && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: active ? 600 : 500,
                  letterSpacing: 0.1,
                }}
              >
                {it.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
