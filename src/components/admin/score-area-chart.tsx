"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ScoreChartPoint = {
  label: string;
  score: number;
  iso: string;
};

type ScoreAreaChartProps = {
  data: ScoreChartPoint[];
};

export function ScoreAreaChart({ data }: ScoreAreaChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[320px] items-center justify-center rounded-xl border border-dashed border-white/10 bg-muted/10 px-8 text-sm text-muted-foreground">
        Pas encore assez de données pour afficher la courbe.
      </div>
    );
  }

  return (
    <div className="h-[320px] w-full rounded-xl border border-white/5 bg-muted/5 px-2 py-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 12, right: 16, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="fillScore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="oklch(0.488 0.243 264.376)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="oklch(0.488 0.243 264.376)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            className="stroke-border/60"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />
          <YAxis
            domain={[0, 100]}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={36}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid oklch(1 0 0 / 12%)",
              background: "oklch(0.205 0 0)",
              fontSize: "12px",
            }}
            labelFormatter={(_, payload) => {
              const p = payload?.[0]?.payload as ScoreChartPoint | undefined;
              return p?.iso
                ? new Date(p.iso).toLocaleString("fr-FR", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })
                : "";
            }}
            formatter={(value) => [`${value ?? ""}`, "Score"]}
          />
          <Area
            type="monotone"
            dataKey="score"
            stroke="oklch(0.488 0.243 264.376)"
            strokeWidth={2}
            fill="url(#fillScore)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
