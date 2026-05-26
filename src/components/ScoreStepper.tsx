"use client";

import type { MouseEvent } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { ScoreMark } from "@/components/ScoreMark";

export function ScoreStepper({
  holeNum,
  par,
  value,
  active,
  onActivate,
  onChangePar,
}: {
  holeNum: number;
  par: number;
  value: number | null;
  active: boolean;
  onActivate?: () => void;
  onChangePar?: (n: number) => void;
}) {
  const t = useTheme();

  const cyclePar = (e: MouseEvent) => {
    e.stopPropagation();
    if (!onChangePar) return;
    const next = par === 3 ? 4 : par === 4 ? 5 : 3;
    onChangePar(next);
  };

  return (
    <div
      onClick={onActivate}
      role="button"
      tabIndex={0}
      style={{
        cursor: "pointer",
        fontFamily: "inherit",
        padding: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        width: "100%",
        minWidth: 0,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 9.5,
          color: t.text3,
          fontWeight: 500,
          fontVariantNumeric: "tabular-nums",
          marginBottom: 3,
        }}
      >
        {holeNum}
      </div>
      <div
        onClick={cyclePar}
        style={{
          fontSize: 9.5,
          fontWeight: 500,
          color: t.text2,
          background: t.chip,
          borderRadius: 4,
          padding: "2px 0",
          fontVariantNumeric: "tabular-nums",
          marginBottom: 4,
          cursor: onChangePar ? "pointer" : "default",
        }}
      >
        {par}
      </div>
      <div
        style={{
          width: "100%",
          aspectRatio: "1 / 1",
          position: "relative",
          border: active
            ? `1.5px solid ${t.accent}`
            : value == null
              ? `1px solid ${t.hairline}`
              : "none",
          background: active ? t.accentSoft : "transparent",
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: active && value != null ? 3 : 0,
          boxSizing: "border-box",
        }}
      >
        {value == null ? (
          <span
            style={{
              fontSize: 14,
              color: active ? t.accent : t.text3,
              fontWeight: 600,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {active ? par : "·"}
          </span>
        ) : (
          <ScoreMark score={value} par={par} fontSize={13} />
        )}
      </div>
    </div>
  );
}
