"use client";

import type { CSSProperties, ReactNode, MouseEventHandler } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { IconMonitor, IconLeaf } from "@/components/icons";

export function ParHeader({
  title,
  subtitle,
  right,
  dense = false,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  right?: ReactNode;
  dense?: boolean;
}) {
  const t = useTheme();
  return (
    <div
      style={{
        padding: dense ? "4px 20px 16px" : "8px 20px 20px",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: dense ? 22 : 28,
            fontWeight: 700,
            letterSpacing: -0.5,
            color: t.text,
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 13,
              color: t.text2,
              marginTop: 4,
              letterSpacing: -0.1,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
      {right && <div style={{ flexShrink: 0 }}>{right}</div>}
    </div>
  );
}

export function ParIconButton({
  onClick,
  children,
  size = 36,
  ariaLabel,
}: {
  onClick?: MouseEventHandler<HTMLButtonElement>;
  children: ReactNode;
  size?: number;
  ariaLabel?: string;
}) {
  const t = useTheme();
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      style={{
        width: size,
        height: size,
        borderRadius: 10,
        background: "transparent",
        border: `1px solid ${t.hairline}`,
        color: t.text,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        fontFamily: "inherit",
      }}
    >
      {children}
    </button>
  );
}

export function ParCard({
  children,
  style,
  onClick,
}: {
  children: ReactNode;
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLDivElement>;
}) {
  const t = useTheme();
  return (
    <div
      onClick={onClick}
      style={{
        background: t.surface,
        border: `1px solid ${t.hairline}`,
        borderRadius: 14,
        boxShadow: t.elev,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ParStat({
  label,
  value,
  sub,
  align = "left",
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  align?: "left" | "right" | "center";
}) {
  const t = useTheme();
  return (
    <div style={{ textAlign: align }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 500,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          color: t.text3,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 22,
          fontWeight: 600,
          color: t.text,
          fontVariantNumeric: "tabular-nums",
          letterSpacing: -0.4,
          marginTop: 4,
        }}
      >
        {value}
      </div>
      {sub && (
        <div
          style={{
            fontSize: 12,
            color: t.text2,
            marginTop: 2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

export function ParToPar({
  value,
  size = 13,
}: {
  value: number;
  size?: number;
}) {
  const t = useTheme();
  const sign = value > 0 ? "+" : value < 0 ? "−" : "E";
  const text = value === 0 ? "E" : `${sign}${Math.abs(value)}`;
  return (
    <span
      style={{
        fontSize: size,
        fontWeight: 600,
        color: value < 0 ? t.positive : t.text2,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {text}
    </span>
  );
}

export function VenueBadge({
  venue,
  size = "sm",
  tone = "subtle",
}: {
  venue: "outside" | "sim";
  size?: "xs" | "sm";
  tone?: "subtle" | "strong";
}) {
  const t = useTheme();
  const label = venue === "sim" ? "Sim" : "Outside";
  const Icon = venue === "sim" ? IconMonitor : IconLeaf;
  const small = size === "xs";
  const strong = tone === "strong";
  const color = strong ? t.text : t.text2;
  const bg = strong ? t.surface2 : t.chip;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: small ? 3 : 4,
        padding: small ? "2px 6px" : "3px 8px",
        borderRadius: 999,
        background: bg,
        color,
        fontSize: small ? 9.5 : 10.5,
        fontWeight: 600,
        letterSpacing: 0.4,
        textTransform: "uppercase",
        lineHeight: 1,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <Icon size={small ? 9 : 11} />
      {label}
    </span>
  );
}

interface SegmentedItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

export function SegmentedControl<T extends string>({
  items,
  value,
  onChange,
  size = "md",
}: {
  items: SegmentedItem<T>[];
  value: T;
  onChange?: (v: T) => void;
  size?: "sm" | "md";
}) {
  const t = useTheme();
  const tall = size === "md";
  return (
    <div
      style={{
        display: "inline-flex",
        width: "100%",
        background: t.chip,
        borderRadius: 10,
        padding: 3,
        gap: 2,
      }}
    >
      {items.map((it) => {
        const active = it.id === value;
        return (
          <button
            key={it.id}
            onClick={() => onChange && onChange(it.id)}
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              background: active ? t.surface : "transparent",
              color: active ? t.text : t.text2,
              boxShadow: active ? t.elev : "none",
              borderRadius: 8,
              padding: tall ? "6px 10px" : "4px 8px",
              fontSize: 13,
              fontWeight: active ? 600 : 500,
              letterSpacing: -0.1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            {it.label}
            {it.count != null && (
              <span
                style={{
                  fontSize: 11,
                  color: active ? t.text2 : t.text3,
                  fontVariantNumeric: "tabular-nums",
                  fontWeight: 500,
                }}
              >
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
