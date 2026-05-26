"use client";

import type { CSSProperties } from "react";
import { useTheme } from "@/components/ThemeProvider";

export function ScoreMark({
  score,
  par,
  fontSize = 14,
  fontWeight = 700,
  dim = false,
}: {
  score: number | null;
  par: number;
  fontSize?: number;
  fontWeight?: number;
  dim?: boolean;
}) {
  const t = useTheme();
  if (score == null) {
    return (
      <span
        style={{
          fontSize,
          color: t.text3,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        ·
      </span>
    );
  }
  const d = score - par;
  const wrap: CSSProperties = {
    width: "100%",
    aspectRatio: "1 / 1",
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontVariantNumeric: "tabular-nums",
  };
  const numStyle = (color: string, weight = fontWeight): CSSProperties => ({
    position: "relative",
    zIndex: 1,
    fontSize,
    fontWeight: weight,
    color,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
  });
  const accent = dim ? t.text3 : t.accent;
  const bogeyColor = dim ? t.text3 : t.text;
  const dangerColor = dim ? t.text3 : t.danger;
  const gold = dim ? t.text3 : "#D4AF37";

  // Hole-in-one — special gold treatment, overrides the eagle/albatross mark.
  if (score === 1) {
    return (
      <div style={wrap}>
        <div
          style={{
            position: "absolute",
            inset: 1,
            background: gold,
            borderRadius: 999,
            boxShadow: dim ? "none" : `0 0 0 1.5px ${gold}, 0 0 6px ${gold}55`,
          }}
        />
        <span style={numStyle("#fff")}>{score}</span>
      </div>
    );
  }

  if (d <= -2) {
    return (
      <div style={wrap}>
        <div
          style={{
            position: "absolute",
            inset: 1,
            background: accent,
            borderRadius: 999,
          }}
        />
        <span style={numStyle("#fff")}>{score}</span>
      </div>
    );
  }
  if (d === -1) {
    return (
      <div style={wrap}>
        <div
          style={{
            position: "absolute",
            inset: 1,
            border: `1.5px solid ${accent}`,
            borderRadius: 999,
          }}
        />
        <span style={numStyle(accent)}>{score}</span>
      </div>
    );
  }
  if (d === 0) {
    return (
      <div style={wrap}>
        <span style={numStyle(dim ? t.text2 : t.text, 600)}>{score}</span>
      </div>
    );
  }
  if (d >= 3) {
    return (
      <div style={wrap}>
        <span style={numStyle(dangerColor, 700)}>{score}</span>
      </div>
    );
  }
  const rings = d;
  const ringGap = 2.5;
  return (
    <div style={wrap}>
      {Array.from({ length: rings }).map((_, i) => {
        const inset = i * (ringGap + 1.5);
        const radius = 6 - i * 1.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: inset,
              left: inset,
              right: inset,
              bottom: inset,
              border: `1.5px solid ${bogeyColor}`,
              borderRadius: Math.max(2, radius),
            }}
          />
        );
      })}
      <span style={numStyle(bogeyColor)}>{score}</span>
    </div>
  );
}
