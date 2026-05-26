"use client";

import type { CSSProperties, ReactNode } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { ParTabBar, type TabId } from "@/components/ParTabBar";

interface ParScreenProps {
  children: ReactNode;
  tab?: TabId | null;
  hideTab?: boolean;
  scroll?: boolean;
  overlay?: ReactNode;
}

// Tab bar is anchored absolutely to bottom: 0 of this wrapper, instead of
// living at the end of a flex column. This is more robust on iOS PWA where
// some viewport-height calculations are flaky and a flex container can end
// up shorter than the visible area, leaving the bar partway up the screen.
export function ParScreen({
  children,
  tab = null,
  hideTab = false,
  scroll = true,
  overlay,
}: ParScreenProps) {
  const t = useTheme();
  const scrollStyle: CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflowY: scroll ? "auto" : "hidden",
    overflowX: "hidden",
    paddingTop: "calc(var(--par-status-pad) + 8px)",
    // Reserve room for the tab bar so content doesn't end up behind it.
    paddingBottom: hideTab
      ? "env(safe-area-inset-bottom, 0px)"
      : "calc(env(safe-area-inset-bottom, 0px) + 64px)",
  };
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: t.bg,
        // Subtle accent-tinted glow at the top + a softer one at the bottom.
        // Reads as "light on a fairway" — picks up whatever accent you choose.
        backgroundImage: `radial-gradient(120% 70% at 50% -10%, ${t.accentSoft} 0%, transparent 55%), radial-gradient(90% 60% at 50% 110%, ${t.accentSoft} 0%, transparent 55%)`,
        color: t.text,
        overflow: "hidden",
      }}
    >
      <div className="par-scroll" style={scrollStyle}>
        {children}
      </div>
      {!hideTab && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            background: t.bg,
          }}
        >
          <ParTabBar current={tab} />
        </div>
      )}
      {overlay}
    </div>
  );
}
