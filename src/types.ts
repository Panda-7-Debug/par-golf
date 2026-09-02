export interface Round {
  id: string;
  course: string;
  loc: string;
  date: string;
  pars: number[];
  holes: number[];
  score: number;
  par: number;
  createdAt: number;
  /** Legacy field from earlier versions. New rounds never set it; kept
   *  optional so old exports import without loss. */
  venue?: string;
}

export interface Club {
  id: string;
  name: string;
  brand: string;
  model: string;
  loft: number | null;
  yards: number;
  shaft: string;
  order: number;
}

export type ThemeMode = "light" | "dark" | "system";
export type AccentName =
  | "fairway"
  | "slate"
  | "stone"
  | "amber"
  | "crimson"
  | "violet";

export interface Settings {
  id: "singleton";
  themeMode: ThemeMode;
  /**
   * Either an AccentName preset key (e.g. "fairway") or a hex color string
   * (e.g. "#7AB893") for a custom-picked accent.
   */
  accent: string;
  userName: string;
  customBrands: string[];
  // Marks whether the default starter clubs have ever been seeded for this
  // install. Once true, we never auto-seed again — so deleting every club
  // and reopening leaves the bag empty instead of resurrecting the defaults.
  clubsSeeded?: boolean;
}

export interface RoundDraft {
  id: "add-round";
  course: string;
  loc: string;
  dateIso: string;
  pars: number[];
  scores: (number | null)[];
  active: number;
  updatedAt: number;
}
