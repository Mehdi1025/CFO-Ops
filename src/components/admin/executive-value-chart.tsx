"use client";

import type { ExecutiveValuePoint } from "@/lib/executive-summary";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Props = { data: ExecutiveValuePoint[] };

export function ExecutiveValueChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-white/10 bg-black/20 px-8 text-sm tracking-tight text-zinc-500">
        Pas encore assez de données pour la courbe « création de valeur ».
      </div>
    );
  }

  const maxV = Math.max(8, ...data.map((d) => d.value));

  return (
    <div className="h-[300px] w-full rounded-xl border border-white/10 bg-black/30 px-2 py-3">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 12, right: 18, left: 4, bottom: 4 }}
        >
          <defs>
            <linearGradient id="execValueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.45} />
              <stop offset="55%" stopColor="#a78bfa" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="execStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 6"
            vertical={false}
            stroke="rgba(255,255,255,0.06)"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: "rgba(228,228,231,0.55)" }}
            axisLine={false}
            tickLine={false}
            dy={6}
          />
          <YAxis
            domain={[0, Math.ceil(maxV * 1.08)]}
            tick={{ fontSize: 10, fill: "rgba(228,228,231,0.55)" }}
            axisLine={false}
            tickLine={false}
            width={34}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid rgba(250,204,21,0.25)",
              background: "rgba(9,9,11,0.94)",
              fontSize: "12px",
              letterSpacing: "-0.02em",
            }}
            labelFormatter={(_, payload) => {
              const p = payload?.[0]?.payload as ExecutiveValuePoint | undefined;
              return p?.iso
                ? new Date(p.iso + "T12:00:00").toLocaleDateString("fr-FR", {
                    weekday: "short",
                    day: "numeric",
                    month: "long",
                  })
                : "";
            }}
            formatter={(value) => [`Σ impact ${value}`, "Valeur"]}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="url(#execStrokeGrad)"
            strokeWidth={2}
            fill="url(#execValueFill)"
            dot={false}
            activeDot={{ r: 5, strokeWidth: 0, fill: "#fde68a" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
