"use client";

import { TeamRadarDualChart } from "@/components/team-radar/team-radar-dual-chart";
import type { GeniusHighlightDTO } from "@/components/team-radar/team-radar-genius-card";
import { TeamRadarGeniusCard } from "@/components/team-radar/team-radar-genius-card";
import { TeamRadarMeteors } from "@/components/team-radar/team-radar-meteors";
import { TeamRadarSyncPanel } from "@/components/team-radar/team-radar-sync-panel";
import type { TeamRadarInsightPayload } from "@/lib/team-radar-insights";

export function TeamRadarView({
  insights,
  genius,
}: {
  insights: TeamRadarInsightPayload;
  genius: GeniusHighlightDTO;
}) {
  return (
    <div className="relative min-h-screen bg-zinc-950 text-foreground">
      <TeamRadarMeteors />

      <div className="relative z-[1] mx-auto max-w-5xl px-4 py-14 sm:px-8 lg:px-10 lg:py-20">
        <header className="mb-16 space-y-4 text-center sm:text-left">
          <p className="text-[10px] font-extralight uppercase tracking-[0.48em] text-muted-foreground">
            Data-viz · Comparatif équipe
          </p>
          <h1 className="text-4xl font-extralight tracking-tight text-white sm:text-5xl">
            Team Radar
          </h1>
          <p className="mx-auto max-w-2xl text-sm font-extralight leading-relaxed text-muted-foreground sm:mx-0">
            Ramzi &amp; Salah — compétences reflétées par les signaux réels des derniers audits (diffs &
            fichiers), collision des périmètres, et mise en avant du meilleur livrable récent.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-[10px] font-extralight uppercase tracking-[0.4em] text-muted-foreground">
            Radar de compétences
          </h2>
          <TeamRadarDualChart
            ramzi={insights.ramzi}
            salah={insights.salah}
            geniusSource={insights.source}
          />
        </section>

        <section className="mt-16 space-y-4">
          <h2 className="text-[10px] font-extralight uppercase tracking-[0.4em] text-muted-foreground">
            Sync or clash
          </h2>
          <TeamRadarSyncPanel
            collaboration={insights.collaboration}
            syncPercent={insights.syncPercent}
            clashImminent={insights.clashImminent}
          />
        </section>

        <section className="mt-16 space-y-4">
          <h2 className="text-[10px] font-extralight uppercase tracking-[0.4em] text-muted-foreground">
            Coup de génie du jour
          </h2>
          <TeamRadarGeniusCard genius={genius} geniusPraise={insights.geniusPraise} />
        </section>
      </div>
    </div>
  );
}
