"use client";

import { cn } from "@/lib/utils";
import type { CollaborationMetrics } from "@/lib/team-radar-insights";
import { motion } from "framer-motion";

export function TeamRadarSyncPanel({
  collaboration,
  syncPercent,
  clashImminent,
}: {
  collaboration: CollaborationMetrics;
  syncPercent: number | null;
  clashImminent: boolean;
}) {
  const hasScore = syncPercent !== null;
  const pct = hasScore
    ? Math.min(100, Math.max(0, Math.round(syncPercent)))
    : null;

  const sharedPreview = collaboration.sharedPaths.slice(0, 6);
  const sharedExtra = collaboration.sharedPaths.length - sharedPreview.length;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-xl sm:p-8",
        clashImminent && "border-red-500/35 shadow-[0_0_40px_-10px_rgba(239,68,68,0.35)]",
      )}
    >
      <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1 space-y-4">
          <div className="space-y-2">
            <p className="text-[10px] font-extralight uppercase tracking-[0.38em] text-muted-foreground">
              Collaboration · Sync or clash
            </p>
            <h3 className="text-xl font-light tracking-tight text-foreground sm:text-2xl">
              Synchronisation d&apos;équipe
            </h3>
            <p className="max-w-xl text-xs font-extralight leading-relaxed text-muted-foreground">
              Les pourcentages ci-dessous sont calculés uniquement à partir des chemins de fichiers
              extraits des derniers audits (diffs Git et références explicites dans le markdown).
            </p>
          </div>

          {!collaboration.hasPathData ? (
            <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 text-xs font-extralight text-muted-foreground">
              Aucun chemin de fichier détecté dans les audits affichés — impossible de mesurer
              l&apos;intersection sans données de diff.
            </p>
          ) : (
            <>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-extralight text-muted-foreground">Fichiers (Ramzi)</dt>
                  <dd className="tabular-nums text-foreground">{collaboration.pathsRamzi}</dd>
                </div>
                <div>
                  <dt className="font-extralight text-muted-foreground">Fichiers (Salah)</dt>
                  <dd className="tabular-nums text-foreground">{collaboration.pathsSalah}</dd>
                </div>
                <div>
                  <dt className="font-extralight text-muted-foreground">Intersection</dt>
                  <dd className="tabular-nums text-foreground">{collaboration.overlapCount}</dd>
                </div>
                <div>
                  <dt className="font-extralight text-muted-foreground">Union</dt>
                  <dd className="tabular-nums text-foreground">{collaboration.unionCount}</dd>
                </div>
                <div>
                  <dt className="font-extralight text-muted-foreground">Jaccard</dt>
                  <dd className="tabular-nums text-foreground">
                    {collaboration.jaccardPercent}%
                  </dd>
                </div>
                <div>
                  <dt className="font-extralight text-muted-foreground">Complémentarité</dt>
                  <dd className="tabular-nums text-foreground">
                    {hasScore ? `${pct}%` : "—"}
                  </dd>
                </div>
              </dl>
              <p className="text-[11px] font-extralight leading-relaxed text-muted-foreground">
                Jaccard = intersection ÷ union (sur les chemins distincts). Complémentarité affichée =
                100 % − Jaccard — périmètres disjoints → valeur élevée ; mêmes fichiers → faible.
              </p>
              {sharedPreview.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[10px] font-extralight uppercase tracking-[0.28em] text-muted-foreground">
                    Fichiers communs
                  </p>
                  <ul className="max-h-28 overflow-y-auto rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2 font-mono text-[10px] font-extralight leading-relaxed text-cyan-100/90">
                    {sharedPreview.map((p) => (
                      <li key={p} className="truncate">
                        {p}
                      </li>
                    ))}
                    {sharedExtra > 0 ? (
                      <li className="text-muted-foreground">+ {sharedExtra} autre(s)</li>
                    ) : null}
                  </ul>
                </div>
              ) : (
                <p className="text-[11px] font-extralight text-muted-foreground">
                  Aucun fichier présent dans les deux derniers audits en même temps.
                </p>
              )}
            </>
          )}
        </div>

        <div className="relative flex shrink-0 flex-col items-center gap-3 lg:pt-2">
          <div className="relative size-36">
            <svg className="-rotate-90" viewBox="0 0 120 120" aria-hidden>
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                className="stroke-white/[0.08]"
                strokeWidth="10"
              />
              <motion.circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                className={cn(
                  !hasScore && "stroke-white/[0.12]",
                  hasScore && clashImminent && "stroke-red-400",
                  hasScore && !clashImminent && "stroke-cyan-400/90",
                )}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={326.73}
                initial={{ strokeDashoffset: 326.73 }}
                animate={{
                  strokeDashoffset:
                    hasScore && pct !== null ? 326.73 * (1 - pct / 100) : 326.73,
                }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extralight tabular-nums text-foreground">
                {hasScore ? pct : "—"}
              </span>
              <span className="text-[9px] font-extralight uppercase tracking-[0.25em] text-muted-foreground">
                {hasScore ? "%" : ""}
              </span>
            </div>
          </div>
          <span className="max-w-[12rem] text-center text-[10px] font-extralight uppercase tracking-[0.3em] text-muted-foreground">
            {!collaboration.hasPathData
              ? "Données fichiers absentes"
              : clashImminent
                ? "Friction détectée"
                : "Synergie probable"}
          </span>
        </div>
      </div>

      {clashImminent ? (
        <motion.div
          className="mt-6 rounded-xl border border-red-500/40 bg-red-950/30 px-4 py-3 text-center"
          animate={{
            x: [0, -2, 2, -1, 1, 0],
            opacity: [1, 0.92, 1, 0.94, 1],
          }}
          transition={{
            duration: 0.45,
            repeat: Infinity,
            repeatDelay: 1.8,
          }}
          style={{
            textShadow:
              "1px 0 #f43f5e, -1px 0 #22d3ee, 0 0 12px rgba(248,113,113,0.45)",
          }}
        >
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-red-200">
            Clash imminent
          </p>
          <p className="mt-1 text-xs font-extralight text-red-100/85">
            Seuil dépassé sur les chiffres d&apos;intersection (fichiers communs / Jaccard / volumes)
            — prévoir une revue ou un merge coordonné.
          </p>
        </motion.div>
      ) : null}
    </div>
  );
}
