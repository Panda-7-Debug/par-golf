"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { db, ensureSeed, makeId } from "@/lib/db";
import type { Club } from "@/types";

export function useClubs() {
  useEffect(() => {
    ensureSeed();
  }, []);

  const clubs = useLiveQuery(
    async () => {
      const all = await db.clubs.toArray();
      return all.sort((a, b) => a.order - b.order);
    },
    [],
    [] as Club[],
  );

  return {
    clubs: clubs ?? [],
    addClub: async (data: Omit<Club, "id" | "order">) => {
      const existing = await db.clubs.toArray();
      const maxOrder = existing.reduce((m, c) => Math.max(m, c.order), -1);
      const club: Club = { ...data, id: makeId("c"), order: maxOrder + 1 };
      await db.clubs.put(club);
      return club;
    },
    updateClub: async (id: string, patch: Partial<Club>) => {
      await db.clubs.update(id, patch);
    },
    deleteClub: async (id: string) => {
      await db.clubs.delete(id);
    },
    moveClub: async (id: string, direction: -1 | 1) => {
      const all = (await db.clubs.toArray()).sort((a, b) => a.order - b.order);
      const idx = all.findIndex((c) => c.id === id);
      if (idx < 0) return;
      const swapIdx = idx + direction;
      if (swapIdx < 0 || swapIdx >= all.length) return;
      const a = all[idx];
      const b = all[swapIdx];
      await db.transaction("rw", db.clubs, async () => {
        await db.clubs.update(a.id, { order: b.order });
        await db.clubs.update(b.id, { order: a.order });
      });
    },
    reorderClubs: async (orderedIds: string[]) => {
      await db.transaction("rw", db.clubs, async () => {
        await Promise.all(
          orderedIds.map((id, i) => db.clubs.update(id, { order: i })),
        );
      });
    },
  };
}
