"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { RoundDraft } from "@/types";

// Use `null` as the "still loading" sentinel so we can distinguish it from
// `undefined` ("query resolved, no draft saved").
export function useDraft() {
  const draft = useLiveQuery(
    () => db.drafts.get("add-round"),
    [],
    null as RoundDraft | null | undefined,
  );
  return {
    draft, // null = loading, undefined = none, RoundDraft = exists
    saveDraft: async (state: Omit<RoundDraft, "id" | "updatedAt">) => {
      await db.drafts.put({
        ...state,
        id: "add-round",
        updatedAt: Date.now(),
      });
    },
    clearDraft: async () => {
      await db.drafts.delete("add-round");
    },
  };
}

// Helper: does this draft have any user-entered content worth resuming?
export function isDraftMeaningful(d: RoundDraft | null | undefined): boolean {
  if (!d) return false;
  if (d.course.trim().length > 0) return true;
  return d.scores.some((s) => s != null);
}
