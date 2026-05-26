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

export function ParScreen({
  children,
  tab = null,
  hideTab = false,
  scroll = true,
  overlay,
}: ParScreenProps) {
  const t = useTheme();
  const scrollStyle: CSSProperties = {
    flex: 1,
    overflowY: scroll ? "auto" : "hidden",
    overflowX: "hidden",
    paddingTop: "calc(var(--par-status-pad) + 8px)",
  };
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: t.bg,
        color: t.text,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div className="par-scroll" style={scrollStyle}>
        {children}
      </div>
      {!hideTab && <ParTabBar current={tab} />}
      {overlay}
    </div>
  );
}
