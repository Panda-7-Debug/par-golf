"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ParScreen } from "@/components/ParScreen";
import {
  IconAuto,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconMoon,
  IconSun,
  IconUpload,
} from "@/components/icons";
import { useTheme } from "@/components/ThemeProvider";
import { useSettings } from "@/lib/hooks/useSettings";
import { db } from "@/lib/db";
import { PAR_ACCENTS } from "@/lib/theme";
import { APP_VERSION } from "@/lib/version";
import type { Club, Round, Settings, ThemeMode } from "@/types";

function SettingsRow({
  label,
  value,
  right,
  onClick,
  isLast,
}: {
  label: React.ReactNode;
  value?: React.ReactNode;
  right?: React.ReactNode;
  onClick?: () => void;
  isLast?: boolean;
}) {
  const t = useTheme();
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        border: "none",
        background: "transparent",
        cursor: onClick ? "pointer" : "default",
        fontFamily: "inherit",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 16px",
        borderBottom: isLast ? "none" : `1px solid ${t.hairline2}`,
        color: t.text,
        textAlign: "left",
      }}
    >
      <div style={{ flex: 1, fontSize: 15, fontWeight: 500 }}>{label}</div>
      {value && (
        <div
          style={{
            fontSize: 14,
            color: t.text2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value}
        </div>
      )}
      {right ?? <IconChevronRight size={16} style={{ color: t.text3 }} />}
    </button>
  );
}

function SettingsGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <div style={{ marginBottom: 24 }}>
      <div
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: 0.8,
          color: t.text2,
          fontWeight: 700,
          padding: "0 20px 8px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          background: t.surface,
          marginInline: 16,
          border: `1px solid ${t.hairline}`,
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: t.elev,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function ThemeSegment({
  current,
  onChange,
}: {
  current: ThemeMode;
  onChange: (m: ThemeMode) => void;
}) {
  const t = useTheme();
  const opts = [
    { id: "light" as const, label: "Light", Icon: IconSun },
    { id: "dark" as const, label: "Dark", Icon: IconMoon },
    { id: "system" as const, label: "Auto", Icon: IconAuto },
  ];
  return (
    <div
      style={{
        display: "flex",
        gap: 4,
        padding: 4,
        background: t.chip,
        borderRadius: 10,
        margin: "12px 16px",
      }}
    >
      {opts.map((o) => {
        const active = o.id === current;
        return (
          <button
            key={o.id}
            onClick={() => onChange(o.id)}
            style={{
              flex: 1,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              background: active ? t.surface : "transparent",
              boxShadow: active ? t.elev : "none",
              color: active ? t.text : t.text2,
              padding: "8px 4px",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <o.Icon size={14} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function AccentPicker({
  current,
  onChange,
}: {
  current: string;
  onChange: (a: string) => void;
}) {
  const t = useTheme();
  const isCustom = !(current in PAR_ACCENTS);
  const customHex = isCustom && current.startsWith("#") ? current : "#7AB893";
  return (
    <div
      style={{
        padding: "14px 16px",
        display: "flex",
        gap: 10,
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {Object.entries(PAR_ACCENTS).map(([id, a]) => {
        const active = !isCustom && id === current;
        return (
          <button
            key={id}
            onClick={() => onChange(id)}
            aria-label={a.name}
            style={{
              position: "relative",
              width: 36,
              height: 36,
              borderRadius: 999,
              background: a.hex,
              border: "none",
              cursor: "pointer",
              boxShadow: active
                ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${a.hex}`
                : "none",
              padding: 0,
            }}
          >
            {active && (
              <span
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                }}
              >
                <IconCheck size={16} strokeWidth={2.6} />
              </span>
            )}
          </button>
        );
      })}
      {/* Custom color — tap the rainbow swatch to open the OS color picker.
          Once set, the swatch shows the picked color and gets the ring. */}
      <label
        aria-label="Custom color"
        style={{
          position: "relative",
          width: 36,
          height: 36,
          borderRadius: 999,
          cursor: "pointer",
          flexShrink: 0,
          background: isCustom
            ? customHex
            : "conic-gradient(from 0deg, #ff5252, #ffeb3b, #4caf50, #00bcd4, #2196f3, #9c27b0, #ff5252)",
          boxShadow: isCustom
            ? `0 0 0 2px ${t.bg}, 0 0 0 4px ${customHex}`
            : "none",
          display: "inline-block",
        }}
      >
        <input
          type="color"
          value={customHex}
          onChange={(e) => onChange(e.target.value)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: 0,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            padding: 0,
          }}
        />
        {isCustom && (
          <span
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              pointerEvents: "none",
            }}
          >
            <IconCheck size={16} strokeWidth={2.6} />
          </span>
        )}
      </label>
    </div>
  );
}

export default function SettingsPage() {
  const t = useTheme();
  const router = useRouter();
  const { settings, update } = useSettings();
  const themeMode = settings?.themeMode ?? "system";
  const accent = settings?.accent ?? "fairway";
  const userName = settings?.userName ?? "";
  const [clearConfirm, setClearConfirm] = useState(false);
  const importRef = useRef<HTMLInputElement | null>(null);

  const exportData = async () => {
    const [rounds, clubs, s] = await Promise.all([
      db.rounds.toArray(),
      db.clubs.toArray(),
      db.settings.get("singleton"),
    ]);
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      rounds,
      clubs,
      settings: s,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `par-export-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text) as {
        rounds?: Round[];
        clubs?: Club[];
        settings?: Settings;
      };
      await db.transaction(
        "rw",
        db.rounds,
        db.clubs,
        db.settings,
        db.drafts,
        async () => {
          if (Array.isArray(data.rounds)) {
            await db.rounds.clear();
            await db.rounds.bulkPut(data.rounds);
          }
          if (Array.isArray(data.clubs)) {
            await db.clubs.clear();
            await db.clubs.bulkPut(data.clubs);
          }
          if (data.settings) {
            await db.settings.put({ ...data.settings, id: "singleton" });
          }
          await db.drafts.clear();
        },
      );
      alert("Import complete.");
    } catch (err) {
      alert(`Import failed: ${(err as Error).message}`);
    }
  };

  const clearAll = async () => {
    if (!clearConfirm) {
      setClearConfirm(true);
      return;
    }
    await db.transaction(
      "rw",
      db.rounds,
      db.clubs,
      db.settings,
      db.drafts,
      async () => {
        await db.rounds.clear();
        await db.clubs.clear();
        await db.settings.clear();
        await db.drafts.clear();
      },
    );
    setClearConfirm(false);
    router.push("/");
  };

  return (
    <ParScreen hideTab>
      <div
        style={{
          padding: "6px 12px 4px",
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        <button
          onClick={() => router.push("/")}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.accent,
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 2,
            padding: "6px 8px",
          }}
        >
          <IconChevronLeft size={20} />
          Done
        </button>
      </div>

      <div style={{ padding: "4px 20px 22px" }}>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.5 }}>
          Settings
        </div>
      </div>

      <SettingsGroup label="Appearance">
        <div style={{ padding: "6px 4px 0" }}>
          <div style={{ padding: "8px 16px 0", fontSize: 12, color: t.text2 }}>
            Theme
          </div>
          <ThemeSegment
            current={themeMode}
            onChange={(m) => update({ themeMode: m })}
          />
        </div>
        <div style={{ borderTop: `1px solid ${t.hairline2}`, paddingTop: 4 }}>
          <div style={{ padding: "10px 16px 0", fontSize: 12, color: t.text2 }}>
            Accent
          </div>
          <AccentPicker
            current={accent}
            onChange={(a) => update({ accent: a })}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup label="Profile">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "14px 16px",
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 500, flexShrink: 0 }}>
            Name
          </div>
          <input
            value={userName}
            onChange={(e) => update({ userName: e.target.value })}
            placeholder="Shown on the dashboard"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              background: "transparent",
              outline: "none",
              fontFamily: "inherit",
              fontSize: 15,
              color: t.text,
              textAlign: "right",
              padding: 0,
            }}
          />
        </div>
      </SettingsGroup>

      <SettingsGroup label="Data">
        <SettingsRow
          label="Export rounds"
          onClick={exportData}
          right={<IconDownload size={16} style={{ color: t.text2 }} />}
        />
        <SettingsRow
          label="Import"
          onClick={() => importRef.current?.click()}
          right={<IconUpload size={16} style={{ color: t.text2 }} />}
        />
        <input
          ref={importRef}
          type="file"
          accept="application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) importData(f);
            e.target.value = "";
          }}
        />
        <SettingsRow
          label={clearConfirm ? "Tap again to confirm" : "Clear all data"}
          isLast
          onClick={clearAll}
          right={
            <span
              style={{
                fontSize: 13,
                color: t.danger,
                fontWeight: 600,
              }}
            >
              {clearConfirm ? "Confirm" : "Reset"}
            </span>
          }
        />
      </SettingsGroup>

      <SettingsGroup label="About">
        <SettingsRow label="Version" value={APP_VERSION} right={<span />} isLast />
      </SettingsGroup>

      <div
        style={{
          textAlign: "center",
          padding: "8px 20px 36px",
          fontSize: 12,
          color: t.text2,
          fontWeight: 500,
          letterSpacing: 0.2,
        }}
      >
        Par · made for one person. Your data lives on this device.
      </div>
    </ParScreen>
  );
}
