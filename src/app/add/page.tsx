"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ParScreen } from "@/components/ParScreen";
import { ParCard, ParToPar } from "@/components/ParPrimitives";
import { IconCalendar, IconMinus, IconPlus } from "@/components/icons";
import { ScoreStepper } from "@/components/ScoreStepper";
import { useTheme } from "@/components/ThemeProvider";
import { db, STANDARD_PARS } from "@/lib/db";
import { useRounds } from "@/lib/hooks/useRounds";
import { useDraft, isDraftMeaningful } from "@/lib/hooks/useDraft";
import { formatDate, todayIso } from "@/lib/format";
import { IconTrash } from "@/components/icons";
import type { Round } from "@/types";

interface DraftState {
  editingId: string | null;
  course: string;
  loc: string;
  dateIso: string;
  pars: number[];
  scores: (number | null)[];
  active: number;
}

function makeFreshDraft(): DraftState {
  return {
    editingId: null,
    course: "",
    loc: "",
    dateIso: todayIso(),
    pars: [...STANDARD_PARS],
    scores: Array(18).fill(null),
    active: 0,
  };
}

function AddRoundInner() {
  const t = useTheme();
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("edit");
  const { addRound, updateRound, deleteRound } = useRounds();
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Recently-used course + most-recent location + pars for each — so
  // tapping a suggestion chip auto-fills course, location, AND per-hole
  // pars from the last time you played there. Typing the course by hand
  // doesn't touch any of it.
  const recentCourses = useLiveQuery(async () => {
    const rounds = await db.rounds.toArray();
    const seen = new Map<
      string,
      { loc: string; pars: number[]; createdAt: number }
    >();
    rounds.forEach((r) => {
      const k = r.course.trim();
      if (!k) return;
      const prev = seen.get(k);
      if (!prev || r.createdAt > prev.createdAt) {
        seen.set(k, { loc: r.loc, pars: r.pars, createdAt: r.createdAt });
      }
    });
    return Array.from(seen.entries())
      .sort((a, b) => b[1].createdAt - a[1].createdAt)
      .map(([course, v]) => ({ course, loc: v.loc, pars: v.pars }))
      .slice(0, 5);
  }, []);

  const editingRound = useLiveQuery(
    async () => (editId ? await db.rounds.get(editId) : undefined),
    [editId],
  );

  const { draft: savedDraft, saveDraft, clearDraft } = useDraft();

  const [draft, setDraft] = useState<DraftState>(() => makeFreshDraft());
  const [loaded, setLoaded] = useState(false);
  const [resumed, setResumed] = useState(false);

  useEffect(() => {
    if (loaded) return;
    if (editId) {
      if (editingRound) {
        setDraft({
          editingId: editingRound.id,
          course: editingRound.course,
          loc: editingRound.loc,
          dateIso: editingRound.date.includes(",")
            ? todayIsoFromDisplay(editingRound.date)
            : editingRound.date,
          pars: [...editingRound.pars],
          scores: [...editingRound.holes],
          active: 0,
        });
        setLoaded(true);
      }
      return;
    }
    // New round mode — wait for draft query to resolve.
    // savedDraft is null while loading, then undefined (no draft) or the draft.
    if (savedDraft === null) return;
    if (savedDraft && isDraftMeaningful(savedDraft)) {
      setDraft({
        editingId: null,
        course: savedDraft.course,
        loc: savedDraft.loc,
        dateIso: savedDraft.dateIso,
        pars: [...savedDraft.pars],
        scores: [...savedDraft.scores],
        active: savedDraft.active,
      });
      setResumed(true);
    } else {
      setDraft(makeFreshDraft());
    }
    setLoaded(true);
  }, [editId, editingRound, savedDraft, loaded]);

  // Autosave: only when not editing an existing round and only when there's
  // something worth saving. Debounce to coalesce rapid taps.
  useEffect(() => {
    if (!loaded || draft.editingId) return;
    const meaningful =
      draft.course.trim().length > 0 || draft.scores.some((s) => s != null);
    if (!meaningful) return;
    const handle = setTimeout(() => {
      saveDraft({
        course: draft.course,
        loc: draft.loc,
        dateIso: draft.dateIso,
        pars: draft.pars,
        scores: draft.scores,
        active: draft.active,
      });
    }, 300);
    return () => clearTimeout(handle);
  }, [loaded, draft, saveDraft]);

  const startOver = async () => {
    await clearDraft();
    setDraft(makeFreshDraft());
    setResumed(false);
  };

  const entered = useMemo(
    () => draft.scores.filter((s): s is number => s != null),
    [draft.scores],
  );
  const total = entered.reduce((a, b) => a + b, 0);
  const enteredPar = draft.pars
    .filter((_, i) => draft.scores[i] != null)
    .reduce((a, b) => a + b, 0);
  const toPar = total - enteredPar;
  const complete = draft.scores.every((s) => s != null);

  // Per-nine running totals, for the strip at the bottom of the holes card.
  const nineTotals = useMemo(() => {
    const sumRange = (from: number, to: number) => {
      let score = 0;
      let par = 0; // par for entered holes only — used for the running ±delta
      let done = 0;
      for (let i = from; i < to; i++) {
        const s = draft.scores[i];
        if (s != null) {
          par += draft.pars[i];
          score += s;
          done += 1;
        }
      }
      return { score, par, done };
    };
    const front = sumRange(0, 9);
    const back = sumRange(9, 18);
    return {
      front,
      back,
      total: {
        score: front.score + back.score,
        par: front.par + back.par,
        done: front.done + back.done,
      },
      fullFrontPar: draft.pars.slice(0, 9).reduce((a, b) => a + b, 0),
      fullBackPar: draft.pars.slice(9).reduce((a, b) => a + b, 0),
      fullTotalPar: draft.pars.reduce((a, b) => a + b, 0),
    };
  }, [draft.pars, draft.scores]);

  const setScore = (idx: number, v: number) => {
    setDraft((d) => {
      const next = d.scores.slice();
      next[idx] = v;
      return { ...d, scores: next };
    });
  };
  const setHolePar = (idx: number, v: number) => {
    setDraft((d) => {
      const next = d.pars.slice();
      next[idx] = v;
      return { ...d, pars: next };
    });
  };
  const cycleActivePar = () => {
    const cur = draft.pars[draft.active];
    const next = cur === 3 ? 4 : cur === 4 ? 5 : 3;
    setHolePar(draft.active, next);
  };
  const incActive = () => {
    const cur =
      draft.scores[draft.active] == null
        ? draft.pars[draft.active]
        : (draft.scores[draft.active] as number);
    setScore(draft.active, Math.min(12, cur + 1));
  };
  const decActive = () => {
    const cur =
      draft.scores[draft.active] == null
        ? draft.pars[draft.active]
        : (draft.scores[draft.active] as number);
    setScore(draft.active, Math.max(1, cur - 1));
  };

  const onSave = async () => {
    if (!complete) return;
    const totalScore = draft.scores.reduce(
      (a: number, b) => a + (b ?? 0),
      0,
    );
    const totalPar = draft.pars.reduce((a, b) => a + b, 0);
    const payload: Omit<Round, "id" | "createdAt"> = {
      course: draft.course.trim() || "Untitled course",
      loc: draft.loc.trim(),
      date: formatDate(draft.dateIso),
      pars: draft.pars,
      holes: draft.scores as number[],
      score: totalScore,
      par: totalPar,
    };
    if (draft.editingId) {
      await updateRound(draft.editingId, payload);
      router.push(`/history/${draft.editingId}?toast=round-updated`);
    } else {
      await addRound(payload);
      await clearDraft();
      router.push("/?toast=round-added");
    }
  };

  const onCancel = () => {
    if (draft.editingId) router.push(`/history/${draft.editingId}`);
    else router.push("/");
  };

  const onDeleteOrDiscard = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      // Auto-reset the confirmation state after a moment so a stale tap
      // doesn't accidentally delete later.
      setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    if (draft.editingId) {
      await deleteRound(draft.editingId);
      router.push("/history?toast=round-deleted");
    } else {
      await clearDraft();
      router.push("/?toast=draft-discarded");
    }
  };

  if (!loaded) {
    return (
      <ParScreen hideTab>
        <div style={{ padding: 40, textAlign: "center", color: t.text2 }}>
          Loading…
        </div>
      </ParScreen>
    );
  }

  const front = draft.scores.slice(0, 9);
  const back = draft.scores.slice(9);
  const fp = draft.pars.slice(0, 9);
  const bp = draft.pars.slice(9);
  const activeScore = draft.scores[draft.active];
  const activePar = draft.pars[draft.active];

  return (
    <ParScreen hideTab>
      <div
        style={{
          padding: "6px 12px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${t.hairline2}`,
        }}
      >
        <button
          onClick={onCancel}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.text2,
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 500,
            padding: "8px 10px",
          }}
        >
          Cancel
        </button>
        <div style={{ fontSize: 15, fontWeight: 600 }}>
          {draft.editingId ? "Edit round" : "New round"}
        </div>
        {/* Placeholder so title stays centered where the Save button used to be. */}
        <div style={{ width: 62 }} />
      </div>

      {resumed && !draft.editingId && (
        <div
          style={{
            margin: "10px 16px 0",
            padding: "8px 12px",
            background: t.accentSoft,
            color: t.accent,
            borderRadius: 10,
            fontSize: 12,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span>Resumed in-progress round · autosaving</span>
          <button
            onClick={startOver}
            style={{
              border: "none",
              background: "transparent",
              cursor: "pointer",
              color: t.accent,
              fontFamily: "inherit",
              fontSize: 12,
              fontWeight: 700,
              padding: 0,
              textDecoration: "underline",
            }}
          >
            Start over
          </button>
        </div>
      )}

      <div style={{ padding: "14px 20px 8px" }}>
        <div
          style={{
            fontSize: 11,
            textTransform: "uppercase",
            letterSpacing: 0.6,
            color: t.text3,
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          Course
        </div>
        <input
          value={draft.course}
          onChange={(e) =>
            setDraft((d) => ({ ...d, course: e.target.value }))
          }
          placeholder="Course name"
          style={{
            width: "100%",
            border: "none",
            borderBottom: `1px solid ${t.hairline}`,
            background: "transparent",
            padding: "8px 0",
            fontSize: 17,
            fontWeight: 500,
            fontFamily: "inherit",
            color: t.text,
            outline: "none",
            letterSpacing: -0.2,
          }}
        />
        {!draft.course && recentCourses && recentCourses.length > 0 && (
          <div
            style={{
              marginTop: 8,
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
            }}
          >
            {recentCourses.map((c) => (
              <button
                key={c.course}
                onClick={() =>
                  setDraft((d) => {
                    // Only overwrite pars if the user hasn't already tweaked
                    // them from the standard 72-par layout.
                    const parsUnchanged =
                      d.pars.length === STANDARD_PARS.length &&
                      d.pars.every((p, i) => p === STANDARD_PARS[i]);
                    return {
                      ...d,
                      course: c.course,
                      loc: d.loc || c.loc || "",
                      pars:
                        parsUnchanged && c.pars?.length === 18
                          ? [...c.pars]
                          : d.pars,
                    };
                  })
                }
                style={{
                  fontSize: 12,
                  padding: "5px 10px",
                  borderRadius: 999,
                  background: t.chip,
                  color: t.text2,
                  fontWeight: 500,
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                {c.course}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          padding: "14px 20px 8px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 0.6,
              color: t.text3,
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Location
          </div>
          <input
            value={draft.loc}
            onChange={(e) =>
              setDraft((d) => ({ ...d, loc: e.target.value }))
            }
            placeholder="City, state"
            style={{
              width: "100%",
              border: "none",
              borderBottom: `1px solid ${t.hairline}`,
              background: "transparent",
              padding: "8px 0",
              fontSize: 15,
              fontFamily: "inherit",
              color: t.text,
              outline: "none",
            }}
          />
        </div>
        <div>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 0.6,
              color: t.text3,
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            Date
          </div>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 0",
              borderBottom: `1px solid ${t.hairline}`,
              fontSize: 15,
              color: t.text,
              fontVariantNumeric: "tabular-nums",
              position: "relative",
            }}
          >
            <IconCalendar size={14} style={{ color: t.text2 }} />
            <input
              type="date"
              value={draft.dateIso}
              onChange={(e) =>
                setDraft((d) => ({ ...d, dateIso: e.target.value }))
              }
              style={{
                border: "none",
                background: "transparent",
                outline: "none",
                color: t.text,
                fontFamily: "inherit",
                fontSize: 15,
                flex: 1,
                minWidth: 0,
                padding: 0,
              }}
            />
          </label>
        </div>
      </div>

      <div style={{ padding: "18px 16px 4px" }}>
        <ParCard style={{ padding: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                }}
              >
                Through {entered.length}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 10,
                  marginTop: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 32,
                    fontWeight: 700,
                    letterSpacing: -0.8,
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {entered.length === 0 ? "—" : total}
                </span>
                {entered.length > 0 && <ParToPar value={toPar} size={15} />}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    textTransform: "uppercase",
                    letterSpacing: 0.6,
                    color: t.text3,
                    fontWeight: 600,
                  }}
                >
                  Hole {draft.active + 1}
                </div>
                <button
                  onClick={cycleActivePar}
                  style={{
                    border: "none",
                    background: t.chip,
                    color: t.text2,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    fontSize: 10.5,
                    fontWeight: 600,
                    letterSpacing: 0.4,
                    textTransform: "uppercase",
                    padding: "2px 7px",
                    borderRadius: 999,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  par {activePar}
                </button>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 6,
                }}
              >
                <button
                  onClick={decActive}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: `1px solid ${t.hairline}`,
                    background: t.surface,
                    cursor: "pointer",
                    color: t.text,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconMinus size={18} />
                </button>
                <button
                  onClick={() => {
                    if (activeScore == null) setScore(draft.active, activePar);
                  }}
                  disabled={activeScore != null}
                  aria-label={
                    activeScore == null ? "Set score to par" : undefined
                  }
                  style={{
                    border: "none",
                    background:
                      activeScore == null ? t.accentSoft : "transparent",
                    cursor: activeScore == null ? "pointer" : "default",
                    color: activeScore == null ? t.accent : t.text,
                    fontFamily: "inherit",
                    fontSize: 28,
                    fontWeight: 700,
                    minWidth: 44,
                    height: 36,
                    padding: "0 10px",
                    borderRadius: 8,
                    textAlign: "center",
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: -0.5,
                    lineHeight: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {activeScore == null ? activePar : activeScore}
                </button>
                <button
                  onClick={incActive}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: "none",
                    background: t.accent,
                    cursor: "pointer",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <IconPlus size={18} strokeWidth={2.4} />
                </button>
              </div>
            </div>
          </div>

          {(
            [
              ["Front 9", front, fp, 0],
              ["Back 9", back, bp, 9],
            ] as const
          ).map(([label, hs, ps, off]) => (
            <div
              key={label}
              style={{ marginBottom: label === "Front 9" ? 18 : 4 }}
            >
              <div
                style={{
                  fontSize: 10,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: t.text3,
                  fontWeight: 600,
                  marginBottom: 8,
                  padding: "0 2px",
                }}
              >
                {label}
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(9, 1fr)",
                  gap: 4,
                }}
              >
                {hs.map((s, i) => (
                  <ScoreStepper
                    key={i}
                    holeNum={off + i + 1}
                    par={ps[i]}
                    value={s}
                    active={draft.active === off + i}
                    onActivate={() =>
                      setDraft((d) => ({ ...d, active: off + i }))
                    }
                    onChangePar={(p) => setHolePar(off + i, p)}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Per-nine + total running scoreboard */}
          <div
            style={{
              marginTop: 14,
              padding: "12px 6px 4px",
              borderTop: `1px solid ${t.hairline2}`,
              display: "flex",
              justifyContent: "space-around",
              alignItems: "flex-start",
            }}
          >
            {(
              [
                ["Front 9", nineTotals.front, nineTotals.fullFrontPar],
                ["Back 9", nineTotals.back, nineTotals.fullBackPar],
                ["Total", nineTotals.total, nineTotals.fullTotalPar],
              ] as const
            ).map(([label, sec, fullPar], i) => {
              const showToPar = sec.done > 0;
              const sectionToPar = sec.score - sec.par;
              const isTotal = label === "Total";
              return (
                <div
                  key={label}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    borderLeft:
                      i === 0 ? "none" : `1px solid ${t.hairline2}`,
                    padding: "0 8px",
                  }}
                >
                  <div
                    style={{
                      fontSize: 10,
                      textTransform: "uppercase",
                      letterSpacing: 0.6,
                      color: t.text3,
                      fontWeight: 600,
                    }}
                  >
                    {label}
                  </div>
                  <div
                    style={{
                      fontSize: isTotal ? 22 : 18,
                      fontWeight: isTotal ? 700 : 600,
                      marginTop: 4,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: -0.3,
                      color: sec.done > 0 ? t.text : t.text3,
                      lineHeight: 1,
                    }}
                  >
                    {sec.done === 0 ? "—" : sec.score}
                  </div>
                  <div
                    style={{
                      fontSize: 10.5,
                      color: t.text2,
                      marginTop: 4,
                      fontVariantNumeric: "tabular-nums",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <span>par {fullPar}</span>
                    {showToPar && <ParToPar value={sectionToPar} size={11} />}
                  </div>
                </div>
              );
            })}
          </div>
        </ParCard>
      </div>

      <div
        style={{
          padding: "14px 16px 24px",
          fontSize: 11,
          color: t.text3,
          textAlign: "center",
        }}
      >
        Tap the number for par · +/− to adjust · tap a hole to switch · tap par to cycle 3 / 4 / 5
        {!draft.editingId && (
          <>
            <br />
            Progress autosaves — close and come back any time
          </>
        )}
      </div>

      <div
        style={{
          padding: "0 16px 40px",
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <button
          onClick={onSave}
          disabled={!complete}
          style={{
            width: "100%",
            height: 52,
            borderRadius: 14,
            border: "none",
            background: complete ? t.accent : t.chip,
            color: complete ? "#fff" : t.text3,
            cursor: complete ? "pointer" : "default",
            fontFamily: "inherit",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: -0.1,
            boxShadow: complete ? t.elev : "none",
            transition: "background 140ms ease, color 140ms ease",
          }}
        >
          {complete
            ? draft.editingId
              ? "Save changes"
              : "Save round"
            : `Save (${draft.scores.filter((s) => s != null).length}/18 entered)`}
        </button>
        <button
          onClick={onDeleteOrDiscard}
          style={{
            width: "100%",
            height: 44,
            border: `1px solid ${confirmDelete ? t.danger : t.hairline}`,
            background: confirmDelete ? t.danger : "transparent",
            color: confirmDelete ? "#fff" : t.danger,
            cursor: "pointer",
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 600,
            borderRadius: 12,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "background 140ms ease, color 140ms ease",
          }}
        >
          <IconTrash size={16} />
          {confirmDelete
            ? "Tap again to confirm"
            : draft.editingId
              ? "Delete round"
              : "Discard round"}
        </button>
      </div>
    </ParScreen>
  );
}

// "May 26, 2026" → "2026-05-26"
function todayIsoFromDisplay(s: string): string {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return todayIso();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function AddRoundPage() {
  return (
    <Suspense fallback={null}>
      <AddRoundInner />
    </Suspense>
  );
}
