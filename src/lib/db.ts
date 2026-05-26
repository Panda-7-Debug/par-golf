import Dexie, { type Table } from "dexie";
import type { Club, Round, RoundDraft, Settings } from "@/types";
import { DEFAULT_CLUBS } from "@/lib/theme";

class ParDB extends Dexie {
  rounds!: Table<Round, string>;
  clubs!: Table<Club, string>;
  settings!: Table<Settings, string>;
  drafts!: Table<RoundDraft, string>;

  constructor() {
    super("par-golf");
    this.version(1).stores({
      rounds: "id, date, createdAt, venue, course",
      clubs: "id, order",
      settings: "id",
    });
    this.version(2).stores({
      rounds: "id, date, createdAt, venue, course",
      clubs: "id, order",
      settings: "id",
      drafts: "id",
    });
  }
}

export const db = new ParDB();

let seedPromise: Promise<void> | null = null;

export function ensureSeed(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    const existingSettings = await db.settings.get("singleton");
    if (!existingSettings) {
      const defaults: Settings = {
        id: "singleton",
        themeMode: "system",
        accent: "fairway",
        userName: "",
        customBrands: [],
      };
      await db.settings.put(defaults);
    }
    const clubCount = await db.clubs.count();
    if (clubCount === 0) {
      const seeded: Club[] = DEFAULT_CLUBS.map((c, i) => ({
        ...c,
        id: `c-seed-${i}`,
      }));
      await db.clubs.bulkPut(seeded);
    }
  })();
  return seedPromise;
}

export function makeId(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export const STANDARD_PARS = [4, 5, 4, 3, 4, 4, 4, 3, 5, 4, 5, 4, 3, 4, 5, 4, 3, 4];
