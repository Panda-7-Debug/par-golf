"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getTheme, PAR_ACCENTS, resolveTheme, type Theme } from "@/lib/theme";
import type { AccentName, ThemeMode } from "@/types";
import { useSettings } from "@/lib/hooks/useSettings";

interface ThemeContextValue {
  theme: Theme;
  themeMode: ThemeMode;
  accent: AccentName;
  resolved: "light" | "dark";
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function useSystemDark() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const m = window.matchMedia("(prefers-color-scheme: dark)");
    setDark(m.matches);
    const cb = (e: MediaQueryListEvent) => setDark(e.matches);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  }, []);
  return dark;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings();
  const systemDark = useSystemDark();
  const themeMode = settings?.themeMode ?? "system";
  const accent = settings?.accent ?? "fairway";
  const resolved = resolveTheme(themeMode, systemDark);
  const theme = useMemo(() => getTheme(resolved, accent), [resolved, accent]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("theme-dark", resolved === "dark");
    const a = PAR_ACCENTS[accent];
    document.documentElement.style.setProperty("--par-accent", a.hex);
    document.documentElement.style.setProperty("--par-accent-soft", a.soft);
    // Meta theme color for status bar
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.bg);
  }, [resolved, accent, theme.bg]);

  const value = useMemo(
    () => ({ theme, themeMode, accent, resolved }),
    [theme, themeMode, accent, resolved],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Fallback default so SSR / hookless usage doesn't crash
    return getTheme("light", "fairway");
  }
  return ctx.theme;
}

export function useThemeMeta() {
  const ctx = useContext(ThemeContext);
  return ctx;
}
