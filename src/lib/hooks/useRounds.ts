"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { db, ensureSeed, makeId } from "@/lib/db";
import type { Round } from "@/types";

export function useRounds() {
  useEffect(() => {
    ensureSeed();
  }, []);

  // Newest first by createdAt
  const rounds = useLiveQuery(
    async () => {
      const all = await db.rounds.toArray();
      return all.sort((a, b) => b.createdAt - a.createdAt);
    },
    [],
    [] as Round[],
  );

  return {
    rounds: rounds ?? [],
    addRound: async (data: Omit<Round, "id" | "createdAt">) => {
      const id = makeId("r");
      const round: Round = { ...data, id, createdAt: Date.now() };
      await db.rounds.put(round);
      return round;
    },
    updateRound: async (id: string, patch: Partial<Round>) => {
      await db.rounds.update(id, patch);
    },
    deleteRound: async (id: string) => {
      await db.rounds.delete(id);
    },
    getRound: (id: string) => db.rounds.get(id),
  };
}
