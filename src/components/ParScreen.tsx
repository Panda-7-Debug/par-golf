"use client";

import type { CSSProperties, ReactNode } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { ParTabBar, type TabId } from "@/components/ParTabBar";

// Faded tee-view of a golf hole: distant hills, tree line, fairway tapering
// to a green with a flag, bunkers flanking, tee markers in the foreground.
// All colors are rgba with low alpha so it reads as a watermark behind the UI.
const LIGHT_SCENE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
  <path d="M0 410 L60 380 L120 400 L180 370 L240 395 L300 375 L360 400 L400 385 L400 460 L0 460 Z" fill="rgba(140,160,170,0.22)"/>
  <path d="M0 450 Q100 420 200 440 T400 450 L400 495 L0 495 Z" fill="rgba(110,140,95,0.28)"/>
  <g fill="rgba(60,95,60,0.38)">
    <ellipse cx="30" cy="482" rx="22" ry="20"/>
    <ellipse cx="70" cy="477" rx="28" ry="26"/>
    <ellipse cx="110" cy="483" rx="20" ry="18"/>
    <ellipse cx="295" cy="483" rx="22" ry="20"/>
    <ellipse cx="335" cy="478" rx="28" ry="26"/>
    <ellipse cx="375" cy="484" rx="22" ry="20"/>
  </g>
  <path d="M168 492 L232 492 L298 770 L102 770 Z" fill="rgba(140,180,95,0.32)"/>
  <ellipse cx="200" cy="490" rx="34" ry="5" fill="rgba(120,170,85,0.55)"/>
  <line x1="200" y1="490" x2="200" y2="456" stroke="rgba(50,50,50,0.5)" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M200 459 L220 464 L200 469 Z" fill="rgba(200,70,70,0.55)"/>
  <ellipse cx="95" cy="540" rx="36" ry="9" fill="rgba(230,210,170,0.45)"/>
  <ellipse cx="310" cy="548" rx="42" ry="10" fill="rgba(230,210,170,0.45)"/>
  <circle cx="173" cy="735" r="3.2" fill="rgba(220,70,70,0.42)"/>
  <circle cx="227" cy="735" r="3.2" fill="rgba(220,70,70,0.42)"/>
</svg>`;

const DARK_SCENE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
  <path d="M0 410 L60 380 L120 400 L180 370 L240 395 L300 375 L360 400 L400 385 L400 460 L0 460 Z" fill="rgba(90,110,130,0.20)"/>
  <path d="M0 450 Q100 420 200 440 T400 450 L400 495 L0 495 Z" fill="rgba(70,100,75,0.30)"/>
  <g fill="rgba(40,75,45,0.50)">
    <ellipse cx="30" cy="482" rx="22" ry="20"/>
    <ellipse cx="70" cy="477" rx="28" ry="26"/>
    <ellipse cx="110" cy="483" rx="20" ry="18"/>
    <ellipse cx="295" cy="483" rx="22" ry="20"/>
    <ellipse cx="335" cy="478" rx="28" ry="26"/>
    <ellipse cx="375" cy="484" rx="22" ry="20"/>
  </g>
  <path d="M168 492 L232 492 L298 770 L102 770 Z" fill="rgba(85,130,70,0.28)"/>
  <ellipse cx="200" cy="490" rx="34" ry="5" fill="rgba(100,150,75,0.45)"/>
  <line x1="200" y1="490" x2="200" y2="456" stroke="rgba(210,210,210,0.55)" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M200 459 L220 464 L200 469 Z" fill="rgba(220,100,100,0.55)"/>
  <ellipse cx="95" cy="540" rx="36" ry="9" fill="rgba(180,165,120,0.32)"/>
  <ellipse cx="310" cy="548" rx="42" ry="10" fill="rgba(180,165,120,0.32)"/>
  <circle cx="173" cy="735" r="3.2" fill="rgba(220,110,110,0.45)"/>
  <circle cx="227" cy="735" r="3.2" fill="rgba(220,110,110,0.45)"/>
</svg>`;

const LIGHT_SCENE_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(LIGHT_SCENE_SVG)}")`;
const DARK_SCENE_URL = `url("data:image/svg+xml;utf8,${encodeURIComponent(DARK_SCENE_SVG)}")`;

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
  const scene = t.themeName === "dark" ? DARK_SCENE_URL : LIGHT_SCENE_URL;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: t.bg,
        // Layers, painted top to bottom:
        //   1. Accent-tinted glow at top (sky/sunlight)
        //   2. Accent-tinted glow at bottom (fairway grass tint)
        //   3. Faded tee-view illustration anchored to the bottom of the screen
        backgroundImage: `radial-gradient(120% 70% at 50% -10%, ${t.accentSoft} 0%, transparent 55%), radial-gradient(90% 60% at 50% 110%, ${t.accentSoft} 0%, transparent 55%), ${scene}`,
        backgroundSize: "auto, auto, 100% auto",
        backgroundPosition: "0 0, 0 0, center bottom",
        backgroundRepeat: "no-repeat, no-repeat, no-repeat",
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
