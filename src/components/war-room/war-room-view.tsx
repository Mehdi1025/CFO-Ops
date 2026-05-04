"use client";

import type { BrickId, WarRoomPayload } from "@/lib/war-room-insights";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  CreditCard,
  LayoutDashboard,
  LineChart,
  Shield,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const BRICK_ORDER: BrickId[] = ["auth", "stripe", "kpi", "admin"];

const BRICK_ICONS: Record<BrickId, typeof Shield> = {
  auth: Shield,
  stripe: CreditCard,
  kpi: LineChart,
  admin: LayoutDashboard,
};

export function WarRoomView({ payload }: { payload: WarRoomPayload }) {
  const hasTimeData =
    payload.debtVsValue.debtMinutes > 0 || payload.debtVsValue.valueMinutes > 0;

  const chartData = [
    {
      key: "debt",
      name: "Dette · bugs / refactor",
      minutes: Math.round(payload.debtVsValue.debtMinutes),
      fill: "url(#warDebt)",
    },
    {
      key: "value",
      name: "Valeur métier MVP",
      minutes: Math.round(payload.debtVsValue.valueMinutes),
      fill: "url(#warValue)",
    },
  ];

  return (
    <div
      className={cn(
        "relative min-h-screen overflow-x-hidden bg-black text-zinc-100",
        payload.alerts.active &&
          "shadow-[inset_0_0_120px_rgba(239,68,68,0.12)] ring-2 ring-red-500/25",
      )}
    >
      {payload.alerts.active ? (
        <motion.div
          className="pointer-events-none fixed inset-0 z-[15] bg-red-600/[0.07]"
          animate={{ opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden
        />
      ) : null}

      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.78' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          mixBlendMode: "overlay",
        }}
      />

      <AnimatePresence>
        {payload.alerts.active ? (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed left-1/2 top-4 z-[70] flex w-[min(92vw,720px)] -translate-x-1/2 flex-col gap-2 rounded-2xl border border-red-500/55 bg-red-950/85 px-5 py-4 shadow-[0_0_60px_rgba(239,68,68,0.45)] backdrop-blur-xl"
            role="alert"
          >
            <div className="flex items-center gap-3 text-red-100">
              <motion.span
                animate={{ scale: [1, 1.08, 1], opacity: [1, 0.82, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
              >
                <AlertTriangle className="size-6 shrink-0 text-red-400" aria-hidden />
              </motion.span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-red-300">
                  Alerte rouge · War Room
                </p>
                <ul className="mt-1 list-inside list-disc text-sm font-extralight leading-snug text-red-50/95">
                  {payload.alerts.messages.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        className={cn(
          "relative z-[10] mx-auto max-w-6xl px-4 py-12 sm:px-8 lg:py-16",
          payload.alerts.active && "pt-28 sm:pt-32",
        )}
      >
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 text-center sm:text-left"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[10px] font-extralight uppercase tracking-[0.42em] text-zinc-500">
            <Zap className="size-3.5 text-amber-400" aria-hidden />
            Command Center
          </div>
          <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-500 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-6xl">
            War Room
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm font-extralight leading-relaxed text-zinc-500 sm:mx-0">
            Vue stratégique du MVP Mini CFO Digital — progression issue des **scores IA stockés** en base
            (audits Git), dette vs valeur, et priorité tactique.
          </p>
          <p className="mt-3 text-[11px] font-extralight text-zinc-600">
            {payload.reportCount} rapport{payload.reportCount !== 1 ? "s" : ""} analysé
            {payload.reportCount !== 1 ? "s" : ""}
            {payload.latestProjectProgress != null
              ? ` · Dernier projectProgress IA : ${payload.latestProjectProgress}%`
              : ""}
          </p>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.55 }}
          className="mb-10 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 shadow-[0_0_80px_-30px_rgba(52,211,153,0.35)] backdrop-blur-2xl sm:p-8"
        >
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[10px] font-extralight uppercase tracking-[0.38em] text-emerald-400/90">
                MVP Progress
              </p>
              <h2 className="mt-1 text-xl font-light text-white sm:text-2xl">
                Chemin vers le lancement
              </h2>
              <p className="mt-1 max-w-xl text-xs font-extralight text-zinc-500">
                Les quatre piliers sont notés **par l’IA à chaque audit** (`mvpBrick*`) à partir du diff réel,
                puis **moyennés** sur les rapports qui contiennent ces scores. La barre globale = moyenne des
                quatre piliers — ou, à défaut, la moyenne des `projectProgress` des anciens audits.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2 text-right">
              <span
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[9px] uppercase tracking-[0.2em]",
                  payload.mvpProgressSource === "brick_scores_ia" &&
                    "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
                  payload.mvpProgressSource === "project_progress_only" &&
                    "border-amber-500/35 bg-amber-500/10 text-amber-200",
                  payload.mvpProgressSource === "none" &&
                    "border-white/10 bg-white/[0.04] text-zinc-500",
                )}
              >
                {payload.mvpProgressSource === "brick_scores_ia"
                  ? "Données : scores pilier IA"
                  : payload.mvpProgressSource === "project_progress_only"
                    ? "Données : projectProgress uniquement"
                    : "En attente d’audits"}
              </span>
              <div>
                <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-500">Global</p>
                <p className="text-4xl font-extralight tabular-nums text-emerald-300">
                  {payload.mvpOverallPercent}
                  <span className="text-lg text-emerald-500/80">%</span>
                </p>
              </div>
            </div>
          </div>

          <div className="relative h-4 overflow-hidden rounded-full border border-white/[0.06] bg-black/50">
            <motion.div
              className="relative h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-400 to-cyan-300"
              initial={{ width: 0 }}
              animate={{ width: `${payload.mvpOverallPercent}%` }}
              transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
              style={{
                boxShadow:
                  "0 0 24px rgba(52,211,153,0.55), 0 0 48px rgba(34,211,238,0.25)",
              }}
            />
          </div>

          {!payload.brickDetailAvailable ? (
            <p className="mt-6 rounded-xl border border-amber-500/25 bg-amber-950/25 px-4 py-3 text-xs font-extralight leading-relaxed text-amber-100/90">
              {payload.mvpProgressSource === "project_progress_only"
                ? "Les détails par pilier (Auth, Stripe, KPI, Admin) ne sont pas encore en base — relance un audit pour enregistrer les champs mvpBrick* du nouveau format IA."
                : "Aucune donnée MVP exploitable — enregistre au moins un audit POST /api/audit avec Groq."}
            </p>
          ) : null}

          <div
            className={cn(
              "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
              !payload.brickDetailAvailable && "opacity-40",
            )}
          >
            {BRICK_ORDER.map((id, i) => {
              const b = payload.bricks[id];
              const Icon = BRICK_ICONS[id];
              const pct = payload.brickDetailAvailable ? b.percent : 0;
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.06, duration: 0.45 }}
                  className="rounded-2xl border border-white/[0.06] bg-black/25 p-4 backdrop-blur-md"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-light text-zinc-300">
                      <Icon className="size-4 text-cyan-400/90" aria-hidden />
                      {b.label}
                    </div>
                    <span className="text-sm tabular-nums text-white">
                      {payload.brickDetailAvailable ? `${b.percent}%` : "—"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500/90 to-fuchsia-500/80"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.2 + i * 0.07, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      style={{ boxShadow: "0 0 12px rgba(34,211,238,0.4)" }}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.55 }}
          className="relative mb-10 overflow-hidden rounded-3xl border border-fuchsia-500/20 bg-gradient-to-br from-fuchsia-950/40 via-black/40 to-cyan-950/30 p-[1px] shadow-[0_0_100px_-40px_rgba(217,70,239,0.5)]"
        >
          <div className="rounded-[calc(1.5rem-1px)] bg-black/65 px-6 py-10 backdrop-blur-2xl sm:px-12 sm:py-14">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <Sparkles className="size-5 text-fuchsia-400" aria-hidden />
              <span className="text-[10px] font-extralight uppercase tracking-[0.38em] text-fuchsia-300/90">
                Next Big Task
              </span>
              <span
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[9px] uppercase tracking-wider",
                  payload.nextBigTaskSource === "groq"
                    ? "border-cyan-500/35 bg-cyan-500/10 text-cyan-300"
                    : "border-white/10 bg-white/[0.05] text-zinc-400",
                )}
              >
                {payload.nextBigTaskSource === "groq" ? "IA" : "Heuristique"}
              </span>
            </div>
            <p className="text-balance text-2xl font-extralight leading-snug tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
              {payload.nextBigTask}
            </p>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.55 }}
          className="rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 backdrop-blur-2xl sm:p-8"
        >
          <div className="mb-6 flex items-start gap-3">
            <Activity className="mt-0.5 size-5 text-emerald-400/90" aria-hidden />
            <div>
              <p className="text-[10px] font-extralight uppercase tracking-[0.36em] text-zinc-500">
                Dette vs Valeur
              </p>
              <h2 className="mt-1 text-lg font-light text-white sm:text-xl">
                Temps estimé (audits) : refactor / hors KPI vs livrables métier
              </h2>
              <p className="mt-2 max-w-2xl text-xs font-extralight text-zinc-500">
                Dette : <code className="rounded bg-white/5 px-1">technicalDebt</code> ou{" "}
                <code className="rounded bg-white/5 px-1">impactScore &lt; 40</code>. Valeur :{" "}
                <code className="rounded bg-white/5 px-1">impactScore ≥ 55</code> sans dette déclarée. Zone
                intermédiaire répartie à 50/50.
              </p>
            </div>
          </div>

          <div className="h-[280px] w-full">
            {hasTimeData ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 8, right: 24, left: 8, bottom: 8 }}
                >
                  <defs>
                    <linearGradient id="warDebt" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#475569" />
                      <stop offset="100%" stopColor="#64748b" />
                    </linearGradient>
                    <linearGradient id="warValue" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#059669" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" stroke="oklch(1 0 0 / 6%)" horizontal={false} />
                  <XAxis
                    type="number"
                    stroke="oklch(0.556 0 0)"
                    tick={{ fill: "oklch(0.556 0 0)", fontSize: 11 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={168}
                    stroke="oklch(0.556 0 0)"
                    tick={{ fill: "oklch(0.708 0 0)", fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: "oklch(1 0 0 / 4%)" }}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid oklch(1 0 0 / 12%)",
                      background: "oklch(0.14 0 0)",
                      fontSize: "12px",
                    }}
                    formatter={(value) => [
                      `${typeof value === "number" ? value : Number(value)} min`,
                      "Estimé",
                    ]}
                  />
                  <Bar dataKey="minutes" radius={[0, 8, 8, 0]} barSize={28}>
                    {chartData.map((entry) => (
                      <Cell key={entry.key} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 text-sm font-extralight text-zinc-500">
                Pas encore de minutes estimées dans les rapports — les audits IA remplissent{" "}
                <code className="mx-1 rounded bg-white/5 px-1">estimatedTime</code>.
              </div>
            )}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
