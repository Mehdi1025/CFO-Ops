"use client";

import { Sparkles } from "lucide-react";

export type GeniusHighlightDTO = {
  developerLabel: string;
  score: number;
  summary: string;
  dateIso: string;
} | null;

export function TeamRadarGeniusCard({
  genius,
  geniusPraise,
}: {
  genius: GeniusHighlightDTO;
  geniusPraise: string;
}) {
  if (!genius) {
    return (
      <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-12 text-center backdrop-blur-md">
        <p className="text-[10px] font-extralight uppercase tracking-[0.38em] text-muted-foreground">
          Coup de génie du jour
        </p>
        <p className="mt-3 text-sm font-extralight text-muted-foreground">
          Aucun audit sur la période — lancez une analyse après les prochains commits.
        </p>
      </div>
    );
  }

  const when = new Date(genius.dateIso).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-br from-cyan-950/40 via-zinc-950/80 to-fuchsia-950/30 p-1 shadow-[0_0_60px_-12px_rgba(34,211,238,0.35)] backdrop-blur-xl">
      <div className="rounded-[15px] bg-zinc-950/85 px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
            <Sparkles className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-extralight uppercase tracking-[0.42em] text-muted-foreground">
              Coup de génie du jour
            </p>
            <p className="mt-1 text-lg font-light tracking-tight text-foreground">
              {genius.developerLabel} · score{" "}
              <span className="font-semibold tabular-nums text-cyan-300">{genius.score}</span>
              /100
            </p>
          </div>
          <span className="ml-auto font-mono text-[11px] font-extralight tabular-nums text-muted-foreground">
            {when}
          </span>
        </div>

        <blockquote className="mt-6 border-l-2 border-cyan-400/40 pl-5 text-lg font-light leading-relaxed text-foreground/95">
          {genius.summary}
        </blockquote>

        <div className="mt-8 rounded-xl border border-white/[0.06] bg-white/[0.03] p-5">
          <p className="text-[10px] font-extralight uppercase tracking-[0.32em] text-muted-foreground">
            Pourquoi c&apos;est du haut niveau
          </p>
          <p className="mt-3 text-sm font-extralight leading-relaxed text-muted-foreground">
            {geniusPraise}
          </p>
        </div>
      </div>
    </div>
  );
}
