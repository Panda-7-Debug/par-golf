"use client";

import { useState } from "react";
import {
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type DotProps,
} from "recharts";
import { useTheme } from "@/components/ThemeProvider";

interface Props {
  scores: number[];
  pars: number[];
  height?: number;
}

interface Point {
  i: number;
  score: number;
}

interface ActiveDotProps extends DotProps {
  index?: number;
  hovered: number | null;
  accent: string;
  surface: string;
}

function CustomDot(props: ActiveDotProps) {
  const { cx, cy, index, hovered, accent, surface } = props;
  if (cx == null || cy == null) return null;
  const isActive = hovered === index;
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={isActive ? 5 : 3.5}
        fill={surface}
        stroke={accent}
        strokeWidth={2}
      />
      {isActive && <circle cx={cx} cy={cy} r={1.5} fill={accent} />}
    </g>
  );
}

export function ScoreTrend({ scores, pars, height = 140 }: Props) {
  const t = useTheme();
  const [hover, setHover] = useState<number | null>(null);
  const data: Point[] = scores.map((s, i) => ({ i, score: s }));
  const avgPar = pars.reduce((a, b) => a + b, 0) / pars.length;
  const min = Math.min(...scores) - 2;
  const max = Math.max(...scores) + 2;

  return (
    <div style={{ position: "relative", width: "100%", height }}>
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart
          data={data}
          // Extra bottom margin to make room for the score tick labels.
          margin={{ top: 16, right: 12, bottom: 28, left: 12 }}
          onMouseMove={(state) => {
            const idx = (state as { activeTooltipIndex?: number })
              .activeTooltipIndex;
            if (typeof idx === "number") setHover(idx);
          }}
          onMouseLeave={() => setHover(null)}
        >
          <XAxis
            dataKey="i"
            domain={[0, Math.max(scores.length - 1, 0.0001)]}
            type="number"
            axisLine={false}
            tickLine={false}
            interval={0}
            ticks={data.map((d) => d.i)}
            tickFormatter={(i: number) => String(scores[i] ?? "")}
            tick={{
              fill: t.text2,
              fontSize: 11,
              fontWeight: 600,
              fontFamily: "inherit",
            }}
            tickMargin={8}
          />
          <YAxis hide domain={[min, max]} />
          <ReferenceLine
            y={avgPar}
            stroke={t.hairline}
            strokeDasharray="2 3"
            label={{
              value: `PAR · ${Math.round(avgPar)}`,
              position: "insideTopRight",
              fill: t.text3,
              fontSize: 9,
              fontWeight: 500,
              letterSpacing: 0.4,
              offset: -4,
            }}
          />
          <Tooltip
            cursor={false}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const v = payload[0].value as number;
              return (
                <div
                  style={{
                    background: t.text,
                    color: t.bg,
                    padding: "4px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 600,
                    fontVariantNumeric: "tabular-nums",
                    whiteSpace: "nowrap",
                    transform: "translateY(-26px)",
                  }}
                >
                  {v}
                </div>
              );
            }}
          />
          <Line
            type="linear"
            dataKey="score"
            stroke={t.accent}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            isAnimationActive={false}
            dot={(props: DotProps & { index?: number }) => (
              <CustomDot
                {...props}
                hovered={hover}
                accent={t.accent}
                surface={t.surface}
              />
            )}
            activeDot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
