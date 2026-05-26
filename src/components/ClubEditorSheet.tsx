"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { IconCheck, IconMinus, IconPlus } from "@/components/icons";
import type { Club } from "@/types";

interface DraftClub extends Omit<Club, "id" | "order"> {
  id?: string;
  isNew?: boolean;
}

function loftHint(loft: number | null): string | null {
  if (loft == null) return null;
  if (loft <= 12) return "driver";
  if (loft <= 18) return "fairway wood";
  if (loft <= 26) return "hybrid";
  if (loft <= 36) return "mid iron";
  if (loft <= 44) return "short iron";
  if (loft <= 50) return "pitching wedge";
  if (loft <= 54) return "gap wedge";
  if (loft <= 58) return "sand wedge";
  return "lob wedge";
}

function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  hint,
  decimals = 0,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  unit: string;
  hint?: string | null;
  decimals?: number;
}) {
  const t = useTheme();
  const [text, setText] = useState(String(value));
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!editing) setText(String(value));
  }, [value, editing]);

  const commit = () => {
    const n = parseFloat(text);
    if (Number.isNaN(n)) {
      setText(String(value));
      setEditing(false);
      return;
    }
    const clamped = Math.min(max, Math.max(min, n));
    const rounded =
      decimals === 0 ? Math.round(clamped) : +clamped.toFixed(decimals);
    onChange(rounded);
    setText(String(rounded));
    setEditing(false);
  };

  return (
    <div>
      <div
        style={{
          fontSize: 11,
          textTransform: "uppercase",
          letterSpacing: 0.6,
          color: t.text3,
          fontWeight: 600,
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={() => onChange(Math.max(min, +(value - step).toFixed(1)))}
          style={{
            width: 32,
            height: 32,
            borderRadius: 999,
            border: `1px solid ${t.hairline}`,
            background: t.surface,
            cursor: "pointer",
            color: t.text,
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 0,
          }}
        >
          <IconMinus size={16} />
        </button>
        <div style={{ flex: 1, textAlign: "center", minWidth: 0 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "baseline",
              gap: 4,
              padding: "2px 6px",
              borderRadius: 8,
              maxWidth: "100%",
              background: editing ? t.accentSoft : "transparent",
              transition: "background 0.12s ease",
            }}
          >
            <input
              type="text"
              inputMode="decimal"
              value={text}
              onFocus={(e) => {
                setEditing(true);
                e.target.select();
              }}
              onChange={(e) =>
                setText(e.target.value.replace(/[^0-9.]/g, ""))
              }
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  (e.target as HTMLInputElement).blur();
                } else if (e.key === "Escape") {
                  setText(String(value));
                  setEditing(false);
                  (e.target as HTMLInputElement).blur();
                }
              }}
              style={{
                width: `${Math.max(2, Math.min(4, text.length || 1)) + 0.3}ch`,
                minWidth: "2ch",
                maxWidth: "4.5ch",
                border: "none",
                outline: "none",
                background: "transparent",
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: -0.6,
                fontVariantNumeric: "tabular-nums",
                color: t.text,
                fontFamily: "inherit",
                lineHeight: 1,
                padding: 0,
                textAlign: "center",
              }}
            />
            <span
              style={{ fontSize: 13, color: t.text3, fontWeight: 500 }}
            >
              {unit}
            </span>
          </div>
          {hint && (
            <div
              style={{ fontSize: 11, color: t.text3, marginTop: 4 }}
            >
              {hint}
            </div>
          )}
        </div>
        <button
          onClick={() => onChange(Math.min(max, +(value + step).toFixed(1)))}
          style={{
            width: 32,
            height: 32,
            borderRadius: 999,
            border: "none",
            background: t.accent,
            color: "#fff",
            cursor: "pointer",
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 0,
          }}
        >
          <IconPlus size={16} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}

export function ClubEditorSheet({
  club,
  brands,
  onAddBrand,
  onClose,
  onSave,
}: {
  club: DraftClub | null;
  brands: string[];
  onAddBrand: (b: string) => void;
  onClose: () => void;
  onSave: (c: DraftClub) => void;
}) {
  const t = useTheme();
  const [draft, setDraft] = useState<DraftClub | null>(club);
  const [addingBrand, setAddingBrand] = useState(false);
  const [newBrand, setNewBrand] = useState("");

  useEffect(() => {
    setDraft(club);
    setAddingBrand(false);
    setNewBrand("");
  }, [club]);

  if (!club || !draft) return null;
  const isPutter = draft.name?.toLowerCase().includes("putter") ?? false;

  const commitNewBrand = () => {
    const v = newBrand.trim();
    if (!v) {
      setAddingBrand(false);
      return;
    }
    onAddBrand(v);
    setDraft({ ...draft, brand: v });
    setNewBrand("");
    setAddingBrand(false);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        background: t.scrim,
        display: "flex",
        alignItems: "flex-end",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxHeight: "88%",
          background: t.bg,
          color: t.text,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          boxShadow: "0 -8px 24px rgba(0,0,0,0.18)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "10px 0 0",
          }}
        >
          <div
            style={{
              width: 40,
              height: 4,
              borderRadius: 999,
              background: t.hairline,
            }}
          />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 16px 8px",
          }}
        >
          <button
            onClick={onClose}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: t.text2,
              fontFamily: "inherit",
              fontSize: 15,
              fontWeight: 500,
              padding: "6px 8px",
            }}
          >
            Cancel
          </button>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            {draft.isNew ? "Add club" : "Edit club"}
          </div>
          <button
            onClick={() => onSave(draft)}
            disabled={!draft.name?.trim()}
            style={{
              border: "none",
              background: "transparent",
              cursor: draft.name?.trim() ? "pointer" : "default",
              color: draft.name?.trim() ? t.accent : t.text3,
              fontFamily: "inherit",
              fontSize: 15,
              fontWeight: 600,
              padding: "6px 8px",
            }}
          >
            Save
          </button>
        </div>

        <div
          className="par-scroll"
          style={{ flex: 1, overflowY: "auto", padding: "6px 20px 24px" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr",
              gap: 12,
              marginBottom: 18,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Slot
              </div>
              <input
                value={draft.name}
                onChange={(e) =>
                  setDraft({ ...draft, name: e.target.value })
                }
                placeholder="e.g. 7 Iron"
                style={{
                  width: "100%",
                  border: "none",
                  borderBottom: `1px solid ${t.hairline}`,
                  background: "transparent",
                  padding: "8px 0",
                  fontSize: 17,
                  fontWeight: 600,
                  lineHeight: "24px",
                  fontFamily: "inherit",
                  color: t.text,
                  outline: "none",
                }}
              />
            </div>
            <div>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Model
              </div>
              <input
                value={draft.model || ""}
                onChange={(e) =>
                  setDraft({ ...draft, model: e.target.value })
                }
                placeholder="e.g. JPX 923"
                style={{
                  width: "100%",
                  border: "none",
                  borderBottom: `1px solid ${t.hairline}`,
                  background: "transparent",
                  padding: "8px 0",
                  fontSize: 15,
                  lineHeight: "24px",
                  fontFamily: "inherit",
                  color: t.text,
                  outline: "none",
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                }}
              >
                Brand
              </div>
              <div
                style={{ fontSize: 12, color: t.text2, fontWeight: 500 }}
              >
                {draft.brand}
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
                alignItems: "center",
              }}
            >
              {brands.map((b) => {
                const active = draft.brand === b;
                return (
                  <button
                    key={b}
                    onClick={() => setDraft({ ...draft, brand: b })}
                    style={{
                      border: active
                        ? `1.5px solid ${t.accent}`
                        : `1px solid ${t.hairline}`,
                      background: active ? t.accentSoft : t.surface,
                      color: active ? t.accent : t.text,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: 13,
                      fontWeight: active ? 600 : 500,
                      letterSpacing: -0.1,
                      padding: "7px 12px",
                      borderRadius: 999,
                    }}
                  >
                    {b}
                  </button>
                );
              })}
              {addingBrand ? (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    border: `1.5px solid ${t.accent}`,
                    borderRadius: 999,
                    padding: "4px 4px 4px 12px",
                    background: t.accentSoft,
                  }}
                >
                  <input
                    autoFocus
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitNewBrand();
                      else if (e.key === "Escape") {
                        setAddingBrand(false);
                        setNewBrand("");
                      }
                    }}
                    placeholder="Brand name"
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      color: t.text,
                      fontFamily: "inherit",
                      fontSize: 13,
                      fontWeight: 500,
                      padding: 0,
                      width: 110,
                      minWidth: 0,
                    }}
                  />
                  <button
                    onClick={commitNewBrand}
                    aria-label="Add brand"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      border: "none",
                      background: t.accent,
                      color: "#fff",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <IconCheck size={14} strokeWidth={2.4} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAddingBrand(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    border: `1px dashed ${t.hairline}`,
                    background: "transparent",
                    color: t.text2,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 13,
                    fontWeight: 500,
                    letterSpacing: -0.1,
                    padding: "6px 10px 6px 8px",
                    borderRadius: 999,
                  }}
                >
                  <IconPlus size={13} strokeWidth={2.4} />
                  New brand
                </button>
              )}
            </div>
          </div>

          <div style={{ marginBottom: 22 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                }}
              >
                Shaft
              </div>
              <div
                style={{ fontSize: 11, color: t.text3, fontWeight: 500 }}
              >
                optional
              </div>
            </div>
            <input
              value={draft.shaft || ""}
              onChange={(e) =>
                setDraft({ ...draft, shaft: e.target.value })
              }
              placeholder="e.g. Project X 6.0 · leave blank if unknown"
              style={{
                width: "100%",
                border: "none",
                borderBottom: `1px solid ${t.hairline}`,
                background: "transparent",
                padding: "8px 0",
                fontSize: 15,
                fontFamily: "inherit",
                color: t.text,
                outline: "none",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: isPutter ? "1fr" : "1fr 1fr",
              gap: 18,
              marginBottom: 12,
            }}
          >
            {!isPutter && (
              <Stepper
                label="Loft"
                value={draft.loft == null ? 0 : draft.loft}
                onChange={(v) => setDraft({ ...draft, loft: v })}
                min={6}
                max={70}
                step={0.5}
                decimals={1}
                unit="°"
                hint={loftHint(draft.loft)}
              />
            )}
            <Stepper
              label="Avg carry"
              value={draft.yards}
              onChange={(v) => setDraft({ ...draft, yards: v })}
              min={0}
              max={350}
              step={1}
              unit="yd"
              hint={draft.yards === 0 ? "no carry" : null}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export type { DraftClub };
