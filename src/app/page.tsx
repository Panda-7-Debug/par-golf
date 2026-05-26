"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ParScreen } from "@/components/ParScreen";
import {
  ParHeader,
  ParIconButton,
  ParCard,
  ParStat,
  ParToPar,
  VenueBadge,
  SegmentedControl,
} from "@/components/ParPrimitives";
import { IconCog, IconPlus } from "@/components/icons";
import { ScoreTrend } from "@/components/ScoreTrend";
import { ScoreMark } from "@/components/ScoreMark";
import { useTheme } from "@/components/ThemeProvider";
import { useRounds } from "@/lib/hooks/useRounds";
import { useSettings } from "@/lib/hooks/useSettings";
import { useDraft, isDraftMeaningful } from "@/lib/hooks/useDraft";
import { computeBreakdown, computeStats, venueCounts } from "@/lib/stats";
import { formatDayDate } from "@/lib/format";
import type { Venue } from "@/types";

export default function DashboardPage() {
  const t = useTheme();
  const router = useRouter();
  const { rounds } = useRounds();
  const { settings } = useSettings();
  const { draft: inProgress } = useDraft();
  const [venueFilter, setVenueFilter] = useState<Venue | "all">("all");

  const stats = computeStats(rounds, venueFilter);
  const counts = venueCounts(rounds);
  const breakdown = computeBreakdown(rounds, venueFilter);
  const breakdownItems = [
    { key: "ace", label: "Ace", count: breakdown.ace, score: 1, par: 3 },
    { key: "eagle", label: "Eagle", count: breakdown.eagle, score: 2, par: 4 },
    { key: "birdie", label: "Birdie", count: breakdown.birdie, score: 3, par: 4 },
    { key: "par", label: "Par", count: breakdown.par, score: 4, par: 4 },
    { key: "bogey", label: "Bogey", count: breakdown.bogey, score: 5, par: 4 },
    { key: "double", label: "Double", count: breakdown.double, score: 6, par: 4 },
    { key: "triplePlus", label: "Triple+", count: breakdown.triplePlus, score: 7, par: 4 },
  ];
  const showResume = isDraftMeaningful(inProgress);
  const inProgressHoles =
    inProgress?.scores.filter((s) => s != null).length ?? 0;
  const today = formatDayDate(new Date());
  const greeting = settings?.userName
    ? `Hi, ${settings.userName}`
    : "Welcome back";

  return (
    <ParScreen tab="dashboard">
      <ParHeader
        title={greeting}
        subtitle={today}
        right={
          <ParIconButton
            onClick={() => router.push("/settings")}
            ariaLabel="Settings"
          >
            <IconCog size={18} />
          </ParIconButton>
        }
      />

      <div style={{ padding: "0 20px 18px" }}>
        <button
          onClick={() => router.push("/add")}
          style={{
            width: "100%",
            height: 56,
            borderRadius: 14,
            border: "none",
            background: t.accent,
            color: "#fff",
            cursor: "pointer",
            fontFamily: "inherit",
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: -0.1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            boxShadow: t.elev,
          }}
        >
          <IconPlus size={20} strokeWidth={2.4} />
          {showResume ? "Resume round" : "Add round"}
        </button>
      </div>

      {showResume && inProgress && (
        <div style={{ padding: "0 20px 14px" }}>
          <ParCard
            onClick={() => router.push("/add")}
            style={{
              padding: 14,
              cursor: "pointer",
              borderColor: t.accent,
              borderWidth: 1,
              background: t.accentSoft,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.accent,
                  fontWeight: 600,
                }}
              >
                Round in progress
              </div>
              <div
                style={{
                  fontSize: 14,
                  color: t.text,
                  marginTop: 2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {inProgress.course || "Untitled course"} · {inProgressHoles}/18 holes
              </div>
            </div>
            <span
              style={{
                fontSize: 13,
                color: t.accent,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              Resume →
            </span>
          </ParCard>
        </div>
      )}

      {stats.last ? (
        <div style={{ padding: "0 20px 14px" }}>
          <ParCard
            onClick={() => router.push(`/history/${stats.last!.id}`)}
            style={{ padding: 18, cursor: "pointer" }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 500,
                }}
              >
                Last round
              </div>
              <VenueBadge venue={stats.last.venue} size="xs" />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 600,
                    letterSpacing: -0.2,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {stats.last.course}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: t.text2,
                    marginTop: 2,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {stats.last.date}
                  {stats.last.loc ? ` · ${stats.last.loc}` : ""}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 700,
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: -1,
                    color: t.text,
                  }}
                >
                  {stats.last.score}
                </div>
                <div style={{ marginTop: 2 }}>
                  <ParToPar value={stats.last.score - stats.last.par} size={14} />
                </div>
              </div>
            </div>
          </ParCard>
        </div>
      ) : (
        <div style={{ padding: "0 20px 14px" }}>
          <ParCard style={{ padding: 24, textAlign: "center" }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>
              No rounds yet
            </div>
            <div style={{ fontSize: 13, color: t.text2 }}>
              Tap “Add round” to log your first.
            </div>
          </ParCard>
        </div>
      )}

      {rounds.length > 0 && (
        <>
          <div style={{ padding: "0 20px 12px" }}>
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

          <div style={{ padding: "0 20px 14px" }}>
            <ParCard style={{ padding: 18 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: 14,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      color: t.text3,
                      fontWeight: 500,
                    }}
                  >
                    Average · last {Math.min(stats.recent.length, 5)}
                    {venueFilter !== "all" &&
                      ` · ${venueFilter === "sim" ? "sim" : "outside"}`}
                  </div>
                  {stats.recent.length > 0 ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 10,
                        marginTop: 6,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 32,
                          fontWeight: 700,
                          letterSpacing: -0.8,
                          fontVariantNumeric: "tabular-nums",
                          lineHeight: 1,
                        }}
                      >
                        {stats.avgScore.toFixed(1)}
                      </span>
                      <span
                        style={{
                          fontSize: 14,
                          color: t.text2,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        Typically {stats.avgToPar >= 0 ? "+" : ""}
                        {stats.avgToPar.toFixed(0)}
                      </span>
                    </div>
                  ) : (
                    <div
                      style={{ fontSize: 14, color: t.text2, marginTop: 6 }}
                    >
                      No {venueFilter} rounds yet
                    </div>
                  )}
                </div>
              </div>
              {stats.scores.length > 1 && (
                <ScoreTrend scores={stats.scores} pars={stats.pars} />
              )}
            </ParCard>
          </div>

          <div
            style={{
              padding: "0 20px 12px",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            <ParCard style={{ padding: 16 }}>
              <ParStat
                label="Best round"
                value={stats.best ? stats.best.score : "—"}
                sub={
                  stats.best
                    ? `${stats.best.course.split(" ")[0]} · ${stats.best.date.split(",")[0]}`
                    : ""
                }
              />
            </ParCard>
            <ParCard style={{ padding: 16 }}>
              <ParStat
                label={
                  venueFilter === "all"
                    ? String(new Date().getFullYear())
                    : `${venueFilter === "sim" ? "Sim" : "Outside"} · ${new Date().getFullYear()}`
                }
                value={stats.yearCount}
                sub={`${stats.yearCount} round${stats.yearCount === 1 ? "" : "s"}`}
              />
            </ParCard>
          </div>

          <div
            style={{
              padding: "0 20px 12px",
            }}
          >
            <ParCard style={{ padding: 16 }}>
              <ParStat
                label={`All-time average${
                  venueFilter === "all"
                    ? ""
                    : venueFilter === "sim"
                      ? " · sim"
                      : " · outside"
                }`}
                value={
                  stats.allTimeCount > 0
                    ? stats.allTimeAvg.toFixed(1)
                    : "—"
                }
                sub={
                  stats.allTimeCount > 0
                    ? `Typically ${stats.allTimeAvgToPar >= 0 ? "+" : ""}${stats.allTimeAvgToPar.toFixed(1)} · ${stats.allTimeCount} round${stats.allTimeCount === 1 ? "" : "s"}`
                    : ""
                }
              />
            </ParCard>
          </div>

          <div style={{ padding: "0 20px 24px" }}>
            <ParCard style={{ padding: "16px 14px 14px" }}>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 500,
                  marginBottom: 12,
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                }}
              >
                <span>
                  Scoring breakdown
                  {venueFilter !== "all" &&
                    ` · ${venueFilter === "sim" ? "sim" : "outside"}`}
                </span>
                <span
                  style={{
                    fontSize: 11,
                    color: t.text3,
                    fontWeight: 500,
                    fontVariantNumeric: "tabular-nums",
                    textTransform: "none",
                    letterSpacing: 0,
                  }}
                >
                  {breakdown.totalHoles} hole
                  {breakdown.totalHoles === 1 ? "" : "s"}
                </span>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 4,
                }}
              >
                {breakdownItems.map((item) => {
                  const hasAny = item.count > 0;
                  return (
                    <div
                      key={item.key}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 4,
                        opacity: hasAny ? 1 : 0.45,
                      }}
                    >
                      <div style={{ width: 22, height: 22 }}>
                        <ScoreMark
                          score={item.score}
                          par={item.par}
                          fontSize={11}
                          dim={!hasAny}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 700,
                          fontVariantNumeric: "tabular-nums",
                          letterSpacing: -0.2,
                          color: hasAny ? t.text : t.text3,
                          lineHeight: 1,
                        }}
                      >
                        {item.count}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: t.text3,
                          fontWeight: 500,
                          letterSpacing: 0.2,
                        }}
                      >
                        {item.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </ParCard>
          </div>
        </>
      )}
    </ParScreen>
  );
}
