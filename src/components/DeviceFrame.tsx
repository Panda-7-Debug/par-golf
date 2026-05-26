"use client";

import { useEffect, useState, type ReactNode } from "react";

// Renders children inside a centered iPhone-style frame on viewports >768px.
// On mobile, renders fullscreen with no frame.
export function DeviceFrame({ children }: { children: ReactNode }) {
  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 769px)");
    setIsDesktop(mq.matches);
    const cb = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
  }, []);

  if (!mounted || !isDesktop) {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          height: "100dvh",
          background: "var(--par-bg)",
        }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "#E7E5E0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "auto",
        padding: 24,
      }}
    >
      <div
        // The frame sets --par-status-pad so screens inside leave room for the
        // simulated status bar / dynamic island.
        style={
          {
            width: 402,
            height: 874,
            borderRadius: 48,
            overflow: "hidden",
            position: "relative",
            background: "var(--par-bg)",
            boxShadow:
              "0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)",
            flexShrink: 0,
            ["--par-status-pad" as string]: "54px",
          } as React.CSSProperties
        }
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            top: 11,
            left: "50%",
            transform: "translateX(-50%)",
            width: 126,
            height: 37,
            borderRadius: 24,
            background: "#000",
            zIndex: 50,
            pointerEvents: "none",
          }}
        />
        {children}
        <div
          aria-hidden
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 60,
            height: 34,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            paddingBottom: 8,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              width: 139,
              height: 5,
              borderRadius: 100,
              background: "rgba(0,0,0,0.25)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
