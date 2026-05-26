import type { AccentName, ThemeMode } from "@/types";

export const PAR_ACCENTS: Record<
  AccentName,
  { name: string; hex: string; soft: string }
> = {
  fairway: { name: "Fairway", hex: "oklch(58% 0.11 150)", soft: "oklch(58% 0.11 150 / 0.12)" },
  slate: { name: "Slate", hex: "oklch(58% 0.11 245)", soft: "oklch(58% 0.11 245 / 0.12)" },
  stone: { name: "Stone", hex: "oklch(48% 0.02 60)", soft: "oklch(48% 0.02 60 / 0.14)" },
  amber: { name: "Amber", hex: "oklch(66% 0.13 70)", soft: "oklch(66% 0.13 70 / 0.14)" },
  crimson: { name: "Crimson", hex: "oklch(58% 0.16 25)", soft: "oklch(58% 0.16 25 / 0.12)" },
  violet: { name: "Violet", hex: "oklch(58% 0.13 295)", soft: "oklch(58% 0.13 295 / 0.12)" },
};

export const PAR_LIGHT = {
  bg: "#FAFAF8",
  surface: "#FFFFFF",
  surface2: "#F3F2EE",
  text: "#1A1A19",
  text2: "#6F6E6B",
  text3: "#A09F9C",
  hairline: "rgba(0,0,0,0.07)",
  hairline2: "rgba(0,0,0,0.04)",
  chip: "#F3F2EE",
  danger: "oklch(58% 0.18 25)",
  positive: "oklch(55% 0.11 150)",
  scrim: "rgba(0,0,0,0.4)",
  elev: "0 1px 2px rgba(0,0,0,.035), 0 1px 0 rgba(0,0,0,.02)",
};

export const PAR_DARK = {
  bg: "#0E0E0D",
  surface: "#1F1D1A",
  surface2: "#2A2724",
  text: "#F4F3F0",
  text2: "#A8A6A1",
  text3: "#6E6C68",
  hairline: "rgba(255,255,255,0.10)",
  hairline2: "rgba(255,255,255,0.06)",
  chip: "#2A2724",
  danger: "oklch(65% 0.18 25)",
  positive: "oklch(70% 0.12 150)",
  scrim: "rgba(0,0,0,0.6)",
  elev: "0 1px 0 rgba(255,255,255,.03), 0 2px 6px rgba(0,0,0,.45)",
};

export type Theme = typeof PAR_LIGHT & {
  accent: string;
  accentSoft: string;
  accentName: string; // preset key or hex
  themeName: "light" | "dark";
};

export function resolveAccent(accent: string): { hex: string; soft: string } {
  const preset = (PAR_ACCENTS as Record<string, (typeof PAR_ACCENTS)["fairway"]>)[
    accent
  ];
  if (preset) return { hex: preset.hex, soft: preset.soft };
  // Custom hex — derive a soft (~14% alpha) variant via color-mix.
  return {
    hex: accent,
    soft: `color-mix(in srgb, ${accent} 14%, transparent)`,
  };
}

export function getTheme(
  themeName: "light" | "dark" = "light",
  accent: string = "fairway",
): Theme {
  const base = themeName === "dark" ? PAR_DARK : PAR_LIGHT;
  const { hex, soft } = resolveAccent(accent);
  return {
    ...base,
    accent: hex,
    accentSoft: soft,
    accentName: accent,
    themeName,
  };
}

export function resolveTheme(
  mode: ThemeMode,
  systemDark: boolean,
): "light" | "dark" {
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode;
}

export const PAR_BRANDS = [
  "Titleist",
  "Callaway",
  "TaylorMade",
  "Ping",
  "Mizuno",
  "Cleveland",
  "Cobra",
  "Srixon",
  "PXG",
  "Wilson",
  "Odyssey",
  "Honma",
];

export const DEFAULT_CLUBS: Omit<import("@/types").Club, "id">[] = [
  { name: "Driver", brand: "TaylorMade", model: "Qi10", loft: 9.5, yards: 245, shaft: "Ventus Blue 6 S", order: 0 },
  { name: "3 Wood", brand: "Callaway", model: "Paradym Ai", loft: 15, yards: 220, shaft: "", order: 1 },
  { name: "4 Hybrid", brand: "Ping", model: "G430", loft: 22, yards: 198, shaft: "", order: 2 },
  { name: "5 Iron", brand: "Mizuno", model: "JPX 923", loft: 24, yards: 180, shaft: "KBS Tour 120 S", order: 3 },
  { name: "6 Iron", brand: "Mizuno", model: "JPX 923", loft: 27, yards: 170, shaft: "KBS Tour 120 S", order: 4 },
  { name: "7 Iron", brand: "Mizuno", model: "JPX 923", loft: 31, yards: 160, shaft: "KBS Tour 120 S", order: 5 },
  { name: "8 Iron", brand: "Mizuno", model: "JPX 923", loft: 35, yards: 148, shaft: "KBS Tour 120 S", order: 6 },
  { name: "9 Iron", brand: "Mizuno", model: "JPX 923", loft: 40, yards: 135, shaft: "KBS Tour 120 S", order: 7 },
  { name: "PW", brand: "Mizuno", model: "T22", loft: 46, yards: 120, shaft: "", order: 8 },
  { name: "GW", brand: "Cleveland", model: "RTX 6", loft: 52, yards: 105, shaft: "", order: 9 },
  { name: "SW", brand: "Cleveland", model: "RTX 6", loft: 56, yards: 88, shaft: "", order: 10 },
  { name: "LW", brand: "Cleveland", model: "RTX 6", loft: 60, yards: 68, shaft: "", order: 11 },
  { name: "Putter", brand: "Odyssey", model: "White Hot OG", loft: null, yards: 0, shaft: "", order: 12 },
];
