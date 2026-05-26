"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ParScreen } from "@/components/ParScreen";
import {
  ParHeader,
  ParToPar,
  SegmentedControl,
  VenueBadge,
} from "@/components/ParPrimitives";
import { IconChevronRight, IconFlag, IconSearch } from "@/components/icons";
import { useTheme } from "@/components/ThemeProvider";
import { useRounds } from "@/lib/hooks/useRounds";
import { venueCounts } from "@/lib/stats";
import { monthGroup } from "@/lib/format";
import type { Round, Venue } from "@/types";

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

function HistoryRow({
  round,
  onClick,
}: {
  round: Round;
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
          <VenueBadge venue={round.venue} size="xs" />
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
      <div style={{ textAlign: "right", minWidth: 64 }}>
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
        <div style={{ marginTop: 3 }}>
          <ParToPar value={toPar} size={12} />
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
  const [venueFilter, setVenueFilter] = useState<Venue | "all">("all");
  const [query, setQuery] = useState("");
  const counts = venueCounts(rounds);
  const empty = rounds.length === 0;

  const filtered = rounds
    .filter((r) => venueFilter === "all" || r.venue === venueFilter)
    .filter((r) =>
      r.course.toLowerCase().includes(query.trim().toLowerCase()),
    );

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
            : `${counts.all} round${counts.all === 1 ? "" : "s"} · ${counts.outside} out · ${counts.sim} sim`
        }
      />
      {!empty && (
        <>
          <div style={{ padding: "0 20px 10px" }}>
            <SegmentedControl<Venue | "all">
              value={venueFilter}
              onChange={setVenueFilter}
              items={[
                { id: "all", label: "All", count: counts.all },
                { id: "outside", label: "Outside", count: counts.outside },
                { id: "sim", label: "Sim", count: counts.sim },
              ]}
            />
          </div>
          <SearchField value={query} onChange={setQuery} />
        </>
      )}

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
