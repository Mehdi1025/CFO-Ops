"use client";

import { ExecutiveValueChart } from "@/components/admin/executive-value-chart";
import { StrategicAuditLauncher } from "@/components/admin/strategic-audit-launcher";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { LiquidBattery } from "@/components/ui/liquid-battery";
import { SparklesCore } from "@/components/ui/sparkles-core";
import { TypewriterEffect } from "@/components/ui/typewriter-effect";
import type { ExecutiveDashboardDTO } from "@/lib/executive-summary";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { Activity, AlertTriangle, Gauge, Zap } from "lucide-react";
import Link from "next/link";

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
};

export function ExecutiveDashboardView({
  data,
}: {
  data: ExecutiveDashboardDTO;
}) {
  const [ramzi, salah] = data.energy;

  return (
    <div className="relative min-h-full overflow-hidden bg-[radial-gradient(120%_80%_at_50%_-10%,rgba(34,211,238,0.14),transparent_55%),radial-gradient(90%_60%_at_100%_40%,rgba(244,114,182,0.1),transparent_50%),#050508]">
      <SparklesCore className="opacity-90" particleCount={56} />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(9,9,11,0.2),rgba(9,9,11,0.85))]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-14 pt-10 md:px-8">
        <motion.header
          {...fadeUp}
          transition={{ duration: 0.45 }}
          className="mb-10 text-center md:text-left"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.35em] text-zinc-500">
            Tour de contrôle
          </p>
          <h1 className="mt-2 bg-gradient-to-r from-zinc-100 via-white to-zinc-400 bg-clip-text text-3xl font-semibold tracking-tight text-transparent md:text-4xl">
            Résumé exécutif
          </h1>
          <p className="mt-3 max-w-xl text-sm tracking-tight text-zinc-400">
            Vue macro des quatre univers du MVP — avant le détail opérationnel sur{" "}
            <Link
              href="/suivi"
              className="text-cyan-400/90 underline decoration-cyan-500/40 underline-offset-4 hover:text-cyan-300"
            >
              Performance / Suivi
            </Link>
            .
          </p>
        </motion.header>

        <motion.section
          {...fadeUp}
          transition={{ duration: 0.42, delay: 0.03 }}
          className="mb-10"
        >
          <HoverBorderGradient
            gradientFrom="from-teal-500/50"
            gradientVia="via-zinc-600/30"
            gradientTo="to-violet-500/55"
            className="px-6 py-10 md:px-12 md:py-12"
          >
            <div className="flex flex-col items-center gap-2 text-center md:gap-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.36em] text-zinc-500">
                Operations
              </p>
              <p className="max-w-lg text-sm tracking-tight text-zinc-400">
                Lance une passe IA sur les derniers commits GitHub des deux profils
                suivis, en parallèle.
              </p>
              <div className="mt-4">
                <StrategicAuditLauncher />
              </div>
            </div>
          </HoverBorderGradient>
        </motion.section>

        <div className="grid gap-4 md:grid-cols-2 md:gap-5">
          <motion.div
            {...fadeUp}
            transition={{ duration: 0.42, delay: 0.05 }}
            className="md:col-span-2"
          >
            <HoverBorderGradient
              gradientFrom="from-cyan-500/80"
              gradientVia="via-indigo-500/35"
              gradientTo="to-fuchsia-500/75"
              className="p-6 md:p-8"
            >
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
                    <Zap className="size-4 text-cyan-400" aria-hidden />
                    Univers 1 · Santé &amp; énergie
                  </div>
                  <p className="mt-2 max-w-md text-sm tracking-tight text-zinc-400">
                    Batteries consolidées — cyan (Ramzi) vs magenta (Salah).
                  </p>
                </div>
                <div className="flex flex-wrap items-start justify-center gap-10 lg:justify-end">
                  <MiniBatteryWrap accent="cyan" label={ramzi?.label ?? "Ramzi"}>
                    <LiquidBattery
                      energyLevel={ramzi?.energyLevel ?? 100}
                      fatigueState={ramzi?.fatigueState ?? "calm"}
                    />
                  </MiniBatteryWrap>
                  <MiniBatteryWrap accent="magenta" label={salah?.label ?? "Salah"}>
                    <LiquidBattery
                      energyLevel={salah?.energyLevel ?? 100}
                      fatigueState={salah?.fatigueState ?? "calm"}
                    />
                  </MiniBatteryWrap>
                </div>
              </div>
            </HoverBorderGradient>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.42, delay: 0.1 }}
          >
            <HoverBorderGradient className="flex h-full flex-col p-6">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
                <Gauge className="size-4 text-violet-400" aria-hidden />
                Univers 2 · Impact &amp; valeur
              </div>
              <div className="mt-6 flex flex-1 flex-col justify-center">
                <p className="text-5xl font-semibold tabular-nums tracking-tighter text-white md:text-6xl">
                  {data.mvpPercent}
                  <span className="text-2xl font-normal text-zinc-500">%</span>
                </p>
                <p className="mt-2 text-sm tracking-tight text-zinc-400">
                  MVP complété (agrégat des audits vs cahier des charges — Stripe,
                  KPI, Auth, Admin).
                </p>
              </div>
            </HoverBorderGradient>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.42, delay: 0.14 }}
          >
            <HoverBorderGradient className="flex h-full flex-col p-6">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
                <Activity className="size-4 text-emerald-400" aria-hidden />
                Univers 3 · Live activity
              </div>
              <ul className="mt-5 flex flex-1 flex-col gap-3">
                {(data.liveTitles.length ? data.liveTitles : ["—"]).map(
                  (title, i) => (
                    <li
                      key={`${i}-${title.slice(0, 24)}`}
                      className="rounded-lg border border-white/6 bg-black/25 px-4 py-3 text-sm leading-snug tracking-tight text-zinc-200"
                    >
                      <span className="mr-2 font-mono text-[10px] text-zinc-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {title}
                    </li>
                  ),
                )}
              </ul>
            </HoverBorderGradient>
          </motion.div>

          <motion.div
            {...fadeUp}
            transition={{ duration: 0.42, delay: 0.18 }}
            className="md:col-span-2"
          >
            <HoverBorderGradient
              gradientFrom="from-rose-500/70"
              gradientVia="via-amber-500/30"
              gradientTo="to-red-600/60"
              className="p-6"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className={cn(
                      "mt-0.5 size-5 shrink-0",
                      data.riskActive
                        ? "animate-pulse text-amber-400"
                        : "text-zinc-600",
                    )}
                    aria-hidden
                  />
                  <div>
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.28em] text-zinc-500">
                      Univers 4 · Risques
                    </div>
                    <p className="mt-2 text-sm tracking-tight text-zinc-300">
                      {data.riskActive
                        ? "Signaux actifs — intervention recommandée."
                        : "Aucun signal critique sur la fenêtre récente."}
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    "rounded-full border px-5 py-2 text-center text-xs font-semibold uppercase tracking-[0.2em]",
                    data.riskActive
                      ? "border-amber-400/60 bg-amber-500/15 text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.25)]"
                      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-200/90",
                  )}
                >
                  {data.riskActive ? "Attention requise" : "Sous contrôle"}
                </div>
              </div>
              {data.riskReasons.length > 0 && (
                <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm tracking-tight text-zinc-400">
                  {data.riskReasons.map((r) => (
                    <li key={r}>— {r}</li>
                  ))}
                </ul>
              )}
            </HoverBorderGradient>
          </motion.div>
        </div>

        <motion.section
          {...fadeUp}
          transition={{ duration: 0.45, delay: 0.22 }}
          className="mt-10"
        >
          <HoverBorderGradient className="p-6 md:p-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xs font-medium uppercase tracking-[0.3em] text-zinc-500">
                  Synthèse CFO
                </h2>
                <p className="mt-1 text-lg font-medium tracking-tight text-white">
                  Création de valeur (Σ impactScore / jour)
                </p>
              </div>
              <p className="max-w-sm text-right text-xs tracking-tight text-zinc-500">
                Agrégation des livraisons à forte valeur métier — tendance vers
                les objectifs Stripe, KPI et Auth.
              </p>
            </div>
            <ExecutiveValueChart data={data.valueSeries} />
          </HoverBorderGradient>
        </motion.section>

        <motion.footer
          {...fadeUp}
          transition={{ duration: 0.45, delay: 0.26 }}
          className="mt-10 rounded-2xl border border-white/10 bg-black/40 px-6 py-7 backdrop-blur-md md:px-10"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-zinc-500">
            Prochaine étape stratégique
          </p>
          <TypewriterEffect
            text={data.strategicNextStep}
            className="mt-4 text-base leading-relaxed md:text-lg"
            speedMs={22}
          />
          <p className="mt-4 text-[11px] tracking-tight text-zinc-600">
            Source :{" "}
            {data.strategicSource === "groq"
              ? "analyse IA (Groq) sur les audits récents"
              : "heuristique CFO (sans clé API)"}
          </p>
        </motion.footer>
      </div>
    </div>
  );
}

function MiniBatteryWrap({
  accent,
  label,
  children,
}: {
  accent: "cyan" | "magenta";
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center">
      <span className="mb-2 text-[10px] font-semibold uppercase tracking-[0.35em] text-zinc-500">
        {label}
      </span>
      <div
        className={cn(
          "relative h-[168px] w-[104px] overflow-hidden rounded-[40px]",
          accent === "cyan" &&
            "shadow-[0_0_0_1px_rgba(34,211,238,0.35),0_0_40px_rgba(34,211,238,0.12)]",
          accent === "magenta" &&
            "shadow-[0_0_0_1px_rgba(236,72,153,0.4),0_0_40px_rgba(236,72,153,0.14)]",
        )}
      >
        <div
          className={cn(
            "absolute left-1/2 top-2 z-10 -translate-x-1/2 origin-top scale-[0.24]",
            accent === "magenta" && "[filter:hue-rotate(302deg)_saturate(1.15)]",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
