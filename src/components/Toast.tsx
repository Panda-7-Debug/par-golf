"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { IconCheck } from "@/components/icons";

const MESSAGES: Record<string, string> = {
  "round-added": "Round added",
  "round-updated": "Round updated",
  "round-deleted": "Round deleted",
  "draft-discarded": "Draft discarded",
};

function ToastInner() {
  const t = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const key = params.get("toast");
    const msg = key ? MESSAGES[key] : null;
    if (!msg) return;
    setMessage(msg);
    setMounted(true);
    // Two-frame delay so the transform transition fires from off-screen.
    requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    // Strip the query param immediately so refreshing doesn't re-fire.
    const cleanUrl = pathname || "/";
    router.replace(cleanUrl, { scroll: false });
    const hideT = setTimeout(() => setVisible(false), 2400);
    const removeT = setTimeout(() => setMounted(false), 2700);
    return () => {
      clearTimeout(hideT);
      clearTimeout(removeT);
    };
    // Deliberately only depend on the params instance (rerun when navigation
    // changes url).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  if (!mounted || !message) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: "calc(var(--par-status-pad) + 12px)",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 1000,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "10px 16px",
          borderRadius: 999,
          background: t.text,
          color: t.bg,
          fontSize: 14,
          fontWeight: 600,
          letterSpacing: -0.1,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          transform: visible ? "translateY(0)" : "translateY(-32px)",
          opacity: visible ? 1 : 0,
          transition: "transform 220ms cubic-bezier(.2,.9,.3,1), opacity 220ms ease",
        }}
      >
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: 999,
            background: t.accent,
            color: "#fff",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <IconCheck size={12} strokeWidth={3} />
        </span>
        {message}
      </div>
    </div>
  );
}

export function Toast() {
  return (
    <Suspense fallback={null}>
      <ToastInner />
    </Suspense>
  );
}
