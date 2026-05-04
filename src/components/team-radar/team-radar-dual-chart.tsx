"use client";

import {
  RADAR_DIMENSIONS,
  type AxisScores,
} from "@/lib/team-radar-insights";
import { cn } from "@/lib/utils";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

function toChartRows(ramzi: AxisScores, salah: AxisScores) {
  return RADAR_DIMENSIONS.map(({ key, label }) => ({
    subject: label,
    ramzi: ramzi[key],
    salah: salah[key],
  }));
}

export function TeamRadarDualChart({
  ramzi,
  salah,
  geniusSource,
  className,
}: {
  ramzi: AxisScores;
  salah: AxisScores;
  geniusSource: "groq" | "heuristic";
  className?: string;
}) {
  const data = toChartRows(ramzi, salah);

  return (
    <div
      className={cn(
        "rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl sm:p-6",
        className,
      )}
    >
      <ResponsiveContainer width="100%" height={420}>
        <RadarChart cx="50%" cy="52%" outerRadius="72%" data={data}>
          <PolarGrid stroke="oklch(1 0 0 / 12%)" />
          <PolarAngleAxis
            dataKey="subject"
            tick={{
              fill: "oklch(0.708 0 0)",
              fontSize: 11,
              fontWeight: 500,
            }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={{ fill: "oklch(0.556 0 0)", fontSize: 10 }}
            tickCount={5}
          />
          <Radar
            name="Ramzi"
            dataKey="ramzi"
            stroke="#22d3ee"
            strokeWidth={2}
            fill="#22d3ee"
            fillOpacity={0.22}
            dot={{ r: 3, fillOpacity: 0.9 }}
          />
          <Radar
            name="Salah"
            dataKey="salah"
            stroke="#e879f9"
            strokeWidth={2}
            fill="#e879f9"
            fillOpacity={0.18}
            dot={{ r: 3, fillOpacity: 0.9 }}
          />
          <Tooltip
            contentStyle={{
              borderRadius: "10px",
              border: "1px solid oklch(1 0 0 / 12%)",
              background: "oklch(0.18 0 0)",
              fontSize: "12px",
            }}
            formatter={(value, name) => [
              `${value ?? ""}`,
              name === "ramzi" ? "Ramzi" : "Salah",
            ]}
          />
          <Legend
            wrapperStyle={{ paddingTop: 12 }}
            formatter={(value) => (
              <span className="text-xs font-medium text-muted-foreground">{value}</span>
            )}
          />
        </RadarChart>
      </ResponsiveContainer>
      <div className="mt-3 space-y-1 text-center">
        <p className="text-[10px] font-extralight uppercase tracking-[0.28em] text-muted-foreground/70">
          Radar : données réelles extraites des derniers audits (chemins des diffs Git + signaux dans le
          texte). Aucun score d’axe produit par un LLM.
        </p>
        <p className="text-[10px] font-extralight tracking-[0.06em] text-muted-foreground/55">
          Coup de génie (section ci-dessous) :{" "}
          {geniusSource === "groq" ? "texte assisté par IA" : "extrait du rapport en base"}
        </p>
      </div>
    </div>
  );
}
