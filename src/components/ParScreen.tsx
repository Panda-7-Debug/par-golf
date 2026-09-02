"use client";

import type { CSSProperties, ReactNode } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { ParTabBar, type TabId } from "@/components/ParTabBar";

// Real golf-course photo (Unsplash, mountain-bordered fairway). Served from
// /public so the service worker caches it for offline use.
const COURSE_BG_URL = `url("/course-bg.jpg")`;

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
  // Tint overlay over the photo: heavier in dark mode (the photo is bright,
  // would otherwise wash out the dark UI), lighter in light mode (already
  // close in luminance, just needs to be muted enough not to compete).
  const photoTint =
    t.themeName === "dark"
      ? "linear-gradient(rgba(14,14,13,0.82), rgba(14,14,13,0.82))"
      : "linear-gradient(rgba(250,250,248,0.72), rgba(250,250,248,0.72))";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: t.bg,
        // Layers, painted top to bottom:
        //   1. Accent-tinted glow at top (sky/sunlight)
        //   2. Accent-tinted glow at bottom (fairway grass tint)
        //   3. Semi-opaque bg-color overlay that mutes the photo
        //   4. The actual golf-course photo, anchored center, cover-sized
        backgroundImage: `radial-gradient(120% 70% at 50% -10%, ${t.accentSoft} 0%, transparent 55%), radial-gradient(90% 60% at 50% 110%, ${t.accentSoft} 0%, transparent 55%), ${photoTint}, ${COURSE_BG_URL}`,
        backgroundSize: "auto, auto, auto, cover",
        backgroundPosition: "0 0, 0 0, 0 0, center",
        backgroundRepeat: "no-repeat, no-repeat, no-repeat, no-repeat",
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
            zIndex: 10,
            // Force the tab bar onto its own compositor layer so iOS momentum
            // scrolling can't briefly paint scroll content on top of it.
            transform: "translateZ(0)",
            willChange: "transform",
            isolation: "isolate",
          }}
        >
          <ParTabBar current={tab} />
        </div>
      )}
      {overlay}
    </div>
  );
}
