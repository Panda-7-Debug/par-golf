"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ParScreen } from "@/components/ParScreen";
import { ParHeader, ParToPar } from "@/components/ParPrimitives";
import { IconChevronRight, IconFlag, IconSearch } from "@/components/icons";
import { useTheme } from "@/components/ThemeProvider";
import { useRounds } from "@/lib/hooks/useRounds";
import { bestAchievement, type Achievement } from "@/lib/stats";
import { monthGroup } from "@/lib/format";
import type { Round } from "@/types";

function AchievementBadge({
  kind,
  count,
}: {
  kind: Achievement;
  count: number;
}) {
  const t = useTheme();
  if (!kind || count === 0) return null;
  const label =
    kind === "ace"
      ? count === 1
        ? "Ace"
        : `${count} aces`
      : kind === "eagle"
        ? count === 1
          ? "Eagle"
          : `${count} eagles`
        : count === 1
          ? "Birdie"
          : `${count} birdies`;
  const isAce = kind === "ace";
  const isEagle = kind === "eagle";
  const bg = isAce
    ? "#D4AF37"
    : isEagle
      ? t.accent
      : t.accentSoft;
  const color = isAce || isEagle ? "#fff" : t.accent;
  const border = kind === "birdie" ? `1px solid ${t.accent}` : "none";
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 7px",
        borderRadius: 999,
        background: bg,
        color,
        border,
        fontSize: 9.5,
        fontWeight: 700,
        letterSpacing: 0.4,
        textTransform: "uppercase",
        lineHeight: 1,
        flexShrink: 0,
        boxShadow: isAce
          ? "0 0 0 1px rgba(212,175,55,0.35), 0 0 4px rgba(212,175,55,0.4)"
          : "none",
      }}
    >
      {label}
    </span>
  );
}

function SearchField({
  value,
  onChange,
  placeholder = "Search courses",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const t = useTheme();
  return (
    <div
      style={{
        margin: "0 20px 12px",
        display: "flex",
        alignItems: "center",
        gap: 8,
        background: t.chip,
        borderRadius: 10,
        padding: "9px 12px",
        color: t.text2,
      }}
    >
      <IconSearch size={16} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          outline: "none",
          fontFamily: "inherit",
          fontSize: 16,
          color: t.text,
          padding: 0,
        }}
      />
    </div>
  );
}

function BestBadge() {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 7px",
        borderRadius: 999,
        background: "#D4AF37",
        color: "#fff",
        fontSize: 9.5,
        fontWeight: 700,
        letterSpacing: 0.4,
        textTransform: "uppercase",
        lineHeight: 1,
        flexShrink: 0,
        boxShadow:
          "0 0 0 1px rgba(212,175,55,0.35), 0 0 4px rgba(212,175,55,0.4)",
      }}
    >
      Best
    </span>
  );
}

function HistoryRow({
  round,
  isBest,
  onClick,
}: {
  round: Round;
  isBest: boolean;
  onClick: () => void;
}) {
  const t = useTheme();
  const toPar = round.score - round.par;
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        border: "none",
        background: "transparent",
        textAlign: "left",
        cursor: "pointer",
        fontFamily: "inherit",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px",
        borderBottom: `1px solid ${t.hairline2}`,
        color: t.text,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            minWidth: 0,
          }}
        >
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: -0.1,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              minWidth: 0,
            }}
          >
            {round.course}
          </span>
          {isBest && <BestBadge />}
          {(() => {
            const a = bestAchievement(round);
            return <AchievementBadge kind={a.kind} count={a.count} />;
          })()}
        </div>
        <div
          style={{
            fontSize: 12,
            color: t.text2,
            marginTop: 3,
            fontVariantNumeric: "tabular-nums",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {round.date}
          {round.loc ? ` · ${round.loc}` : ""}
        </div>
      </div>
      <div style={{ textAlign: "right", minWidth: 76 }}>
        <div
          style={{
            fontSize: 20,
            fontWeight: 600,
            lineHeight: 1,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: -0.3,
          }}
        >
          {round.score}
        </div>
        <div
          style={{
            marginTop: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 5,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: t.text3,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            par {round.par}
          </span>
          <ParToPar value={toPar} size={11} />
        </div>
      </div>
      <IconChevronRight size={16} style={{ color: t.text3 }} />
    </button>
  );
}

export default function HistoryPage() {
  const t = useTheme();
  const router = useRouter();
  const { rounds } = useRounds();
  const [query, setQuery] = useState("");
  const empty = rounds.length === 0;

  const filtered = rounds.filter((r) =>
    r.course.toLowerCase().includes(query.trim().toLowerCase()),
  );

  // Lowest score-to-par wins; on ties the most recent round takes it
  // (rounds are already sorted newest-first and sort() is stable).
  const bestRoundId =
    [...rounds].sort(
      (a, b) => a.score - a.par - (b.score - b.par),
    )[0]?.id ?? null;

  const groups: Record<string, Round[]> = {};
  filtered.forEach((r) => {
    const m = monthGroup(r.date);
    (groups[m] = groups[m] || []).push(r);
  });

  return (
    <ParScreen tab="history">
      <ParHeader
        title="History"
        subtitle={
          empty
            ? ""
            : `${rounds.length} round${rounds.length === 1 ? "" : "s"}`
        }
      />
      {!empty && <SearchField value={query} onChange={setQuery} />}

      {empty ? (
        <div style={{ padding: "48px 28px", textAlign: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: t.chip,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              color: t.text3,
            }}
          >
            <IconFlag size={28} />
          </div>
          <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 6 }}>
            No rounds yet
          </div>
          <div
            style={{
              fontSize: 13,
              color: t.text2,
              lineHeight: 1.45,
              maxWidth: 240,
              margin: "0 auto",
            }}
          >
            When you log a round it shows up here, newest first.
          </div>
          <button
            onClick={() => router.push("/add")}
            style={{
              marginTop: 22,
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              background: t.accent,
              color: "#fff",
              padding: "10px 18px",
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Log your first round
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "36px 28px", textAlign: "center" }}>
          <div style={{ fontSize: 14, color: t.text2, fontWeight: 500 }}>
            No matching rounds
          </div>
          <div style={{ fontSize: 12, color: t.text3, marginTop: 4 }}>
            Try a different search or filter.
          </div>
        </div>
      ) : (
        <div>
          {Object.entries(groups).map(([month, list]) => (
            <div key={month}>
              <div
                style={{
                  padding: "14px 20px 6px",
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.8,
                  color: t.text3,
                  fontWeight: 600,
                }}
              >
                {month}
              </div>
              {list.map((r) => (
                <HistoryRow
                  key={r.id}
                  round={r}
                  isBest={r.id === bestRoundId}
                  onClick={() => router.push(`/history/${r.id}`)}
                />
              ))}
            </div>
          ))}
          <div style={{ height: 20 }} />
        </div>
      )}
    </ParScreen>
  );
}
