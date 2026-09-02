"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLiveQuery } from "dexie-react-hooks";
import { ParScreen } from "@/components/ParScreen";
import { ParCard, ParToPar } from "@/components/ParPrimitives";
import { IconChevronLeft, IconTrash } from "@/components/icons";
import { ScoreMark } from "@/components/ScoreMark";
import { useTheme } from "@/components/ThemeProvider";
import { db } from "@/lib/db";
import { useRounds } from "@/lib/hooks/useRounds";
import { computeBreakdown } from "@/lib/stats";

export default function RoundDetailPage() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const round = useLiveQuery(() => db.rounds.get(id!), [id]);
  const { deleteRound } = useRounds();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!round) {
    return (
      <ParScreen hideTab>
        <div style={{ padding: 40, textAlign: "center", color: t.text2 }}>
          Round not found.
          <div style={{ marginTop: 16 }}>
            <button
              onClick={() => router.push("/history")}
              style={{
                border: "none",
                background: "transparent",
                color: t.accent,
                fontFamily: "inherit",
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Back to History
            </button>
          </div>
        </div>
      </ParScreen>
    );
  }

  const front = round.holes.slice(0, 9);
  const back = round.holes.slice(9);
  const fp = round.pars.slice(0, 9);
  const bp = round.pars.slice(9);
  const sumF = front.reduce((a, b) => a + b, 0);
  const sumB = back.reduce((a, b) => a + b, 0);
  const parF = fp.reduce((a, b) => a + b, 0);
  const parB = bp.reduce((a, b) => a + b, 0);

  const onDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await deleteRound(round.id);
    router.push("/history");
  };

  return (
    <ParScreen hideTab>
      <div
        style={{
          padding: "8px 12px 4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 4,
        }}
      >
        <button
          onClick={() => router.push("/history")}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.accent,
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            gap: 2,
            padding: "6px 8px",
          }}
        >
          <IconChevronLeft size={20} />
          History
        </button>
        <button
          onClick={() => router.push(`/add?edit=${round.id}`)}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.accent,
            fontFamily: "inherit",
            fontSize: 15,
            fontWeight: 600,
            padding: "6px 10px",
          }}
        >
          Edit
        </button>
      </div>

      <div style={{ padding: "4px 20px 20px" }}>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.5 }}>
          {round.course}
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 6,
          }}
        >
          <div
            style={{
              fontSize: 13,
              color: t.text2,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {round.date}
            {round.loc ? ` · ${round.loc}` : ""}
          </div>
        </div>
      </div>

      <div style={{ padding: "0 20px 16px" }}>
        <ParCard
          style={{
            padding: 16,
            display: "flex",
            justifyContent: "space-around",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 11,
                color: t.text3,
                textTransform: "uppercase",
                letterSpacing: 0.6,
                fontWeight: 500,
              }}
            >
              Front 9
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                marginTop: 4,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {sumF}
            </div>
            <div
              style={{
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: t.text2,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                par {parF}
              </span>
              <ParToPar value={sumF - parF} size={11} />
            </div>
          </div>
          <div style={{ width: 1, background: t.hairline }} />
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 11,
                color: t.text3,
                textTransform: "uppercase",
                letterSpacing: 0.6,
                fontWeight: 500,
              }}
            >
              Back 9
            </div>
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                marginTop: 4,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {sumB}
            </div>
            <div
              style={{
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: t.text2,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                par {parB}
              </span>
              <ParToPar value={sumB - parB} size={11} />
            </div>
          </div>
          <div style={{ width: 1, background: t.hairline }} />
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 11,
                color: t.text3,
                textTransform: "uppercase",
                letterSpacing: 0.6,
                fontWeight: 500,
              }}
            >
              Total
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                marginTop: 2,
                fontVariantNumeric: "tabular-nums",
                letterSpacing: -0.4,
              }}
            >
              {round.score}
            </div>
            <div
              style={{
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: t.text2,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                par {round.par}
              </span>
              <ParToPar value={round.score - round.par} size={12} />
            </div>
          </div>
        </ParCard>
      </div>

      {(
        [
          ["Front 9", front, fp, 0],
          ["Back 9", back, bp, 9],
        ] as const
      ).map(([label, hs, ps, off]) => (
        <div key={label} style={{ padding: "0 20px 18px" }}>
          <div
            style={{
              fontSize: 11,
              textTransform: "uppercase",
              letterSpacing: 0.6,
              color: t.text3,
              fontWeight: 600,
              marginBottom: 10,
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
            {hs.map((s, i) => {
              const par = ps[i];
              return (
                <div key={i} style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: t.text3,
                      fontWeight: 500,
                      marginBottom: 3,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {off + i + 1}
                  </div>
                  <div
                    style={{
                      fontSize: 9,
                      color: t.text3,
                      marginBottom: 4,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    par {par}
                  </div>
                  <ScoreMark score={s} par={par} fontSize={14} />
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {(() => {
        const b = computeBreakdown([round]);
        const cells = [
          { label: "Ace", score: 1, par: 3, count: b.ace },
          { label: "Eagle", score: 2, par: 4, count: b.eagle },
          { label: "Birdie", score: 3, par: 4, count: b.birdie },
          { label: "Par", score: 4, par: 4, count: b.par },
          { label: "Bogey", score: 5, par: 4, count: b.bogey },
          { label: "Double", score: 6, par: 4, count: b.double },
          { label: "Triple+", score: 7, par: 4, count: b.triplePlus },
        ];
        return (
          <div
            style={{
              margin: "0 20px 24px",
              padding: "14px 10px 12px",
              borderRadius: 10,
              background: t.surface2,
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 4,
              color: t.text2,
            }}
          >
            {cells.map((item) => {
              const hasAny = item.count > 0;
              return (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 3,
                    opacity: hasAny ? 1 : 0.4,
                  }}
                >
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: -0.2,
                      color: hasAny ? t.text : t.text3,
                      lineHeight: 1,
                    }}
                  >
                    {item.count}
                  </div>
                  <div style={{ width: 22, height: 22 }}>
                    <ScoreMark
                      score={item.score}
                      par={item.par}
                      fontSize={10}
                      dim={!hasAny}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 9.5,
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
        );
      })()}

      <div style={{ padding: "0 20px 32px", textAlign: "center" }}>
        <button
          onClick={onDelete}
          style={{
            border: "none",
            background: "transparent",
            cursor: "pointer",
            color: t.danger,
            fontFamily: "inherit",
            fontSize: 14,
            fontWeight: 600,
            padding: "10px 16px",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <IconTrash size={16} />
          {confirmDelete ? "Tap again to confirm delete" : "Delete round"}
        </button>
      </div>
    </ParScreen>
  );
}
