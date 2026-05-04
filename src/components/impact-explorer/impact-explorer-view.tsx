"use client";

import { ImpactParticleCanvas } from "@/components/impact-explorer/impact-particle-canvas";
import {
  impactToCredits,
  type ImpactExplorerParticleDTO,
} from "@/lib/impact-explorer-utils";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

function formatCredits(n: number): string {
  return new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(n);
}

export function ImpactExplorerView({
  particles,
  monthLabel,
}: {
  particles: ImpactExplorerParticleDTO[];
  monthLabel: string;
}) {
  const [selected, setSelected] = useState<ImpactExplorerParticleDTO | null>(null);

  const totalImpact = useMemo(
    () => particles.reduce((s, p) => s + p.impactDisplay, 0),
    [particles],
  );
  const credits = useMemo(() => impactToCredits(totalImpact), [totalImpact]);

  const onPick = useCallback((dto: ImpactExplorerParticleDTO) => {
    setSelected(dto);
  }, []);

  return (
    <div className="relative min-h-screen bg-black text-zinc-100">
      {/* Grain */}
      <div
        className="pointer-events-none fixed inset-0 z-[1] opacity-[0.045]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          mixBlendMode: "overlay",
        }}
        aria-hidden
      />

      <div className="relative z-[2] mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <header className="mb-10 flex flex-col gap-6 border-b border-white/[0.06] pb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <p className="text-[10px] font-extralight uppercase tracking-[0.42em] text-zinc-500">
              CFO · Gravity Flow
            </p>
            <h1 className="text-4xl font-extralight tracking-tight text-white sm:text-5xl">
              Impact Explorer
            </h1>
            <p className="max-w-xl text-sm font-extralight leading-relaxed text-zinc-500">
              Chaque particule est un push audité. La taille reflète la valeur métier (impact IA) ;
              la physique reflète la qualité du livrable et la dette technique.
            </p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-6 py-5 text-right shadow-[0_0_60px_-20px_rgba(52,211,153,0.35)]"
          >
            <p className="text-[10px] font-extralight uppercase tracking-[0.35em] text-emerald-400/90">
              Valeur totale produite · {monthLabel}
            </p>
            <p className="mt-2 text-3xl font-light tabular-nums tracking-tight text-white">
              {formatCredits(credits)}{" "}
              <span className="text-lg font-extralight text-emerald-400/80">IC</span>
            </p>
            <p className="mt-1 text-[11px] font-extralight text-zinc-500">
              Σ impactScore → Impact Credits (× 47,31)
            </p>
            <p className="mt-2 text-[10px] font-extralight text-zinc-600">
              {particles.length} rapport{particles.length !== 1 ? "s" : ""} affiché
              {particles.length !== 1 ? "s" : ""}
            </p>
          </motion.div>
        </header>

        <section className="rounded-3xl border border-white/[0.07] bg-white/[0.02] p-4 backdrop-blur-sm sm:p-6">
          {particles.length === 0 ? (
            <p className="py-24 text-center text-sm font-extralight text-zinc-500">
              Aucun rapport ce mois-ci — lance un audit pour alimenter le flux.
            </p>
          ) : (
            <ImpactParticleCanvas particles={particles} onPick={onPick} />
          )}
        </section>
      </div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 p-4 pb-10 backdrop-blur-md sm:items-center sm:pb-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="impact-modal-title"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className={cn(
                "relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/[0.12]",
                "bg-white/[0.06] p-6 shadow-[0_0_80px_-20px_rgba(255,255,255,0.15)] backdrop-blur-2xl",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                onClick={() => setSelected(null)}
                aria-label="Fermer"
              >
                <X className="size-4" />
              </button>

              <p className="text-[10px] font-extralight uppercase tracking-[0.35em] text-zinc-500">
                Push · {selected.developerLabel}
              </p>
              <h2 id="impact-modal-title" className="mt-2 pr-10 text-xl font-light text-white">
                Impact {selected.impactDisplay}
                {selected.impactEstimated ? (
                  <span className="ml-2 text-xs font-extralight text-amber-400/90">
                    (estimé · audit sans impactScore IA)
                  </span>
                ) : null}
              </h2>
              <p className="mt-1 text-[11px] font-extralight text-zinc-500">
                {new Intl.DateTimeFormat("fr-FR", {
                  dateStyle: "medium",
                  timeStyle: "short",
                }).format(new Date(selected.dateIso))}{" "}
                · Score audit {selected.score}
                {selected.technicalDebt ? (
                  <span className="ml-2 text-red-400/90">· Dette technique signalée</span>
                ) : null}
              </p>

              <div className="mt-5 space-y-4 text-sm font-extralight leading-relaxed text-zinc-300">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-500">Résumé</p>
                  <p className="mt-1.5 whitespace-pre-wrap">{selected.summary}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-500">
                    Pourquoi cet impact (IA)
                  </p>
                  <p className="mt-1.5 text-zinc-200">
                    {selected.impactRationale?.trim() ||
                      "Pas encore de justification IA stockée pour ce rapport — l’estimation visuelle repose sur le score d’audit."}
                  </p>
                </div>
                {selected.detailPreview.trim() ? (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-zinc-500">
                      Extrait audit
                    </p>
                    <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-black/30 p-3 text-[11px] leading-relaxed text-zinc-400">
                      {selected.detailPreview}
                    </pre>
                  </div>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] uppercase tracking-wider text-zinc-400">
                  {selected.particleKind === "gold"
                    ? "Or · valeur ajoutée"
                    : selected.particleKind === "dead"
                      ? "Bloc · friction / dette"
                      : "Neutre"}
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[10px] uppercase tracking-wider text-emerald-300/90">
                  +{formatCredits(impactToCredits(selected.impactDisplay))} IC ce push
                </span>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
