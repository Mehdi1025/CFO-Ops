"use client";

import type { FatigueState } from "@/components/ui/liquid-battery";
import { LiquidBattery } from "@/components/ui/liquid-battery";
import { Brain, CalendarClock, Sparkles, TrendingUp } from "lucide-react";

export type DeveloperHealthProfile = {
  login: string;
  displayName: string;
  energyLevel: number;
  fatigueState: FatigueState;
  /** Moyenne des heures de push sur les derniers audits (7 max). */
  averagePushHour7dLabel: string;
  /** Synthèse tendance + extrait cohérent avec la reco IA. */
  scheduleTrendLabel: string;
  qualityImpact: string;
  aiRecommendation: string;
};

function StatMiniCard({
  title,
  value,
  icon: Icon,
}: {
  title: string;
  value: string;
  icon: typeof CalendarClock;
}) {
  return (
    <div className={cnMiniCard}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-emerald-400/90 shadow-inner">
          <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {title}
          </p>
          <p className="text-sm font-medium leading-snug text-foreground">{value}</p>
        </div>
      </div>
    </div>
  );
}

const cnMiniCard =
  "rounded-xl border border-white/5 bg-background/50 p-4 backdrop-blur-md transition-colors duration-300 hover:border-white/10 hover:bg-background/60";

function DeveloperLabColumn({ profile }: { profile: DeveloperHealthProfile }) {
  return (
    <section className="relative flex flex-col gap-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-zinc-950/80 via-background/40 to-background/20 p-8 shadow-[0_0_80px_-20px_rgba(59,130,246,0.15)] backdrop-blur-xl lg:p-10">
      <div className="pointer-events-none absolute -right-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-primary/5 blur-[100px]" />
      <div className="pointer-events-none absolute -left-16 top-12 h-48 w-48 rounded-full bg-cyan-500/10 blur-[80px]" />

      <header className="relative space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-muted-foreground">
          Laboratoire biométrique
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground lg:text-3xl">
          {profile.displayName}
        </h2>
        <p className="font-mono text-xs text-muted-foreground">@{profile.login}</p>
      </header>

      <div className="relative grid flex-1 gap-8 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-6">
        <div className="flex flex-col gap-4 lg:order-1">
          <StatMiniCard
            title="Heure moyenne de push (7j)"
            value={profile.averagePushHour7dLabel}
            icon={CalendarClock}
          />
          <StatMiniCard
            title="Tendance des horaires"
            value={profile.scheduleTrendLabel}
            icon={TrendingUp}
          />
        </div>

        <div className="relative z-[1] flex justify-center py-4 lg:order-2 lg:py-0">
          <LiquidBattery
            energyLevel={profile.energyLevel}
            fatigueState={profile.fatigueState}
            className="scale-[1.02] lg:scale-110"
          />
        </div>

        <div className="flex flex-col gap-4 lg:order-3">
          <StatMiniCard
            title="Impact sur la qualité"
            value={profile.qualityImpact}
            icon={Brain}
          />
          <StatMiniCard
            title="Recommandation IA"
            value={profile.aiRecommendation}
            icon={Sparkles}
          />
        </div>
      </div>
    </section>
  );
}

export function TeamHealthView({
  profiles,
}: {
  profiles: [DeveloperHealthProfile, DeveloperHealthProfile];
}) {
  const [ramzi, salah] = profiles;

  return (
    <div className="relative mx-auto max-w-[1600px] space-y-12 px-4 py-10 sm:px-8 lg:space-y-16 lg:px-12 lg:py-14">
      <header className="mx-auto max-w-3xl space-y-4 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-cyan-500/80">
          Observatoire · Santé de l&apos;équipe
        </p>
        <h1 className="bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl lg:text-5xl">
          Santé &amp; énergie
        </h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground lg:text-base">
          Fatigue déduite des horaires de push sur 7 jours et du dernier audit Groq (un gros push par jour).
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
        <DeveloperLabColumn profile={ramzi} />
        <DeveloperLabColumn profile={salah} />
      </div>

      <p className="text-center text-[11px] uppercase tracking-[0.25em] text-muted-foreground/80">
        Moyennes sur les 7 derniers audits · Rafraîchissement après chaque audit
      </p>
    </div>
  );
}
