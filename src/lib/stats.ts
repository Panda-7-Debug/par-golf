import type { Round, Venue } from "@/types";
import { parseDate } from "@/lib/format";

export interface DashboardStats {
  last: Round | null;
  recent: Round[];
  avgScore: number;
  avgToPar: number;
  allTimeAvg: number;
  allTimeAvgToPar: number;
  allTimeCount: number;
  best: Round | null;
  yearCount: number;
  scores: number[];
  pars: number[];
}

export function computeStats(
  allRounds: Round[],
  venueFilter: Venue | "all",
): DashboardStats {
  // last round is overall most recent regardless of filter
  const last = allRounds[0] ?? null;

  const filtered = allRounds.filter(
    (r) => venueFilter === "all" || r.venue === venueFilter,
  );
  const recent = filtered.slice(0, 5);
  const hasData = recent.length > 0;
  const avgScore = hasData
    ? recent.reduce((a, r) => a + r.score, 0) / recent.length
    : 0;
  const avgToPar = hasData
    ? recent.reduce((a, r) => a + (r.score - r.par), 0) / recent.length
    : 0;
  const allTimeCount = filtered.length;
  const allTimeAvg =
    allTimeCount > 0
      ? filtered.reduce((a, r) => a + r.score, 0) / allTimeCount
      : 0;
  const allTimeAvgToPar =
    allTimeCount > 0
      ? filtered.reduce((a, r) => a + (r.score - r.par), 0) / allTimeCount
      : 0;
  const best =
    [...filtered].sort((a, b) => a.score - a.par - (b.score - b.par))[0] ?? null;

  const year = new Date().getFullYear();
  const yearCount = filtered.filter((r) => {
    const d = parseDate(r.date);
    return !Number.isNaN(d.getTime()) && d.getFullYear() === year;
  }).length;

  // Chart: oldest-first within the recent window
  const reversed = [...recent].reverse();
  return {
    last,
    recent,
    avgScore,
    avgToPar,
    allTimeAvg,
    allTimeAvgToPar,
    allTimeCount,
    best,
    yearCount,
    scores: reversed.map((r) => r.score),
    pars: reversed.map((r) => r.par),
  };
}

export function venueCounts(rounds: Round[]) {
  return {
    all: rounds.length,
    outside: rounds.filter((r) => r.venue === "outside").length,
    sim: rounds.filter((r) => r.venue === "sim").length,
  };
}

export interface ScoreBreakdown {
  ace: number;
  eagle: number;
  birdie: number;
  par: number;
  bogey: number;
  double: number;
  triplePlus: number;
  totalHoles: number;
}

export function computeBreakdown(
  rounds: Round[],
  venueFilter: Venue | "all",
): ScoreBreakdown {
  const result: ScoreBreakdown = {
    ace: 0,
    eagle: 0,
    birdie: 0,
    par: 0,
    bogey: 0,
    double: 0,
    triplePlus: 0,
    totalHoles: 0,
  };
  const filtered = rounds.filter(
    (r) => venueFilter === "all" || r.venue === venueFilter,
  );
  for (const r of filtered) {
    for (let i = 0; i < r.holes.length; i++) {
      const score = r.holes[i];
      const par = r.pars[i];
      if (score == null) continue;
      result.totalHoles += 1;
      const d = score - par;
      if (score === 1) result.ace += 1;
      else if (d <= -2) result.eagle += 1;
      else if (d === -1) result.birdie += 1;
      else if (d === 0) result.par += 1;
      else if (d === 1) result.bogey += 1;
      else if (d === 2) result.double += 1;
      else result.triplePlus += 1;
    }
  }
  return result;
}
