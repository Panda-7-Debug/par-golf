"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { useEffect } from "react";
import { db, ensureSeed } from "@/lib/db";
import type { Settings } from "@/types";

export function useSettings() {
  useEffect(() => {
    ensureSeed();
  }, []);

  const settings = useLiveQuery(() => db.settings.get("singleton"), []);

  const update = async (patch: Partial<Settings>) => {
    await ensureSeed();
    const current = (await db.settings.get("singleton")) ?? {
      id: "singleton" as const,
      themeMode: "system" as const,
      accent: "fairway" as const,
      userName: "",
      customBrands: [],
    };
    await db.settings.put({ ...current, ...patch });
  };

  return { settings, update };
}
