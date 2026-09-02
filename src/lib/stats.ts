import type { Round } from "@/types";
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
  /** Rolling avg of score-to-par over the last up to 20 rounds — the
   *  handicap-style number shown on the dashboard. */
  handicap: number;
  handicapCount: number;
}

export const HANDICAP_WINDOW = 20;

export function computeStats(allRounds: Round[]): DashboardStats {
  const last = allRounds[0] ?? null;

  const recent = allRounds.slice(0, 5);
  const hasData = recent.length > 0;
  const avgScore = hasData
    ? recent.reduce((a, r) => a + r.score, 0) / recent.length
    : 0;
  const avgToPar = hasData
    ? recent.reduce((a, r) => a + (r.score - r.par), 0) / recent.length
    : 0;
  const allTimeCount = allRounds.length;
  const allTimeAvg =
    allTimeCount > 0
      ? allRounds.reduce((a, r) => a + r.score, 0) / allTimeCount
      : 0;
  const allTimeAvgToPar =
    allTimeCount > 0
      ? allRounds.reduce((a, r) => a + (r.score - r.par), 0) / allTimeCount
      : 0;
  const best =
    [...allRounds].sort((a, b) => a.score - a.par - (b.score - b.par))[0] ??
    null;

  const year = new Date().getFullYear();
  const yearCount = allRounds.filter((r) => {
    const d = parseDate(r.date);
    return !Number.isNaN(d.getTime()) && d.getFullYear() === year;
  }).length;

  // Handicap-ish: rolling avg of score-to-par across the last up to 20 rounds.
  const handicapWindow = allRounds.slice(0, HANDICAP_WINDOW);
  const handicapCount = handicapWindow.length;
  const handicap =
    handicapCount > 0
      ? handicapWindow.reduce((a, r) => a + (r.score - r.par), 0) /
        handicapCount
      : 0;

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
    handicap,
    handicapCount,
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

export function computeBreakdown(rounds: Round[]): ScoreBreakdown {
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
  for (const r of rounds) {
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

// Highest single-round achievement for the history-row badge.
export type Achievement = "ace" | "eagle" | "birdie" | null;

export function bestAchievement(round: Round): {
  kind: Achievement;
  count: number;
} {
  let aces = 0;
  let eagles = 0;
  let birdies = 0;
  for (let i = 0; i < round.holes.length; i++) {
    const score = round.holes[i];
    const par = round.pars[i];
    if (score == null) continue;
    const d = score - par;
    if (score === 1) aces += 1;
    else if (d <= -2) eagles += 1;
    else if (d === -1) birdies += 1;
  }
  if (aces > 0) return { kind: "ace", count: aces };
  if (eagles > 0) return { kind: "eagle", count: eagles };
  if (birdies > 0) return { kind: "birdie", count: birdies };
  return { kind: null, count: 0 };
}
