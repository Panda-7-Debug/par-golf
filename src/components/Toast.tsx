"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "@/components/ThemeProvider";
import { IconCheck } from "@/components/icons";

const MESSAGES: Record<string, string> = {
  "round-added": "Round added",
  "round-updated": "Round updated",
  "round-deleted": "Round deleted",
  "draft-discarded": "Draft discarded",
};

const VISIBLE_MS = 5000;
const REMOVE_MS = 5300;

function ToastInner() {
  const t = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  // Timers held in a ref so the useEffect cleanup below doesn't clear them
  // when router.replace() strips the toast param and re-runs the effect.
  const timers = useRef<{ hide?: number; remove?: number }>({});
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    const key = params.get("toast");
    if (!key) return;
    const msg = MESSAGES[key];
    if (!msg) return;
    // Dedupe: don't re-show if this exact key was just handled at this path.
    const stamp = `${pathname}:${key}:${Date.now()}`;
    if (lastKey.current && lastKey.current.startsWith(`${pathname}:${key}:`)) {
      return;
    }
    lastKey.current = stamp;

    if (timers.current.hide) clearTimeout(timers.current.hide);
    if (timers.current.remove) clearTimeout(timers.current.remove);

    setMessage(msg);
    setMounted(true);
    // Two-frame delay so the transform transition fires from off-screen.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setVisible(true)),
    );
    // Strip the query param so refreshing doesn't re-fire.
    router.replace(pathname || "/", { scroll: false });

    timers.current.hide = window.setTimeout(
      () => setVisible(false),
      VISIBLE_MS,
    );
    timers.current.remove = window.setTimeout(() => {
      setMounted(false);
      setMessage(null);
      lastKey.current = null;
    }, REMOVE_MS);
  }, [params, pathname, router]);

  useEffect(
    () => () => {
      if (timers.current.hide) clearTimeout(timers.current.hide);
      if (timers.current.remove) clearTimeout(timers.current.remove);
    },
    [],
  );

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
          transition:
            "transform 220ms cubic-bezier(.2,.9,.3,1), opacity 220ms ease",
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
