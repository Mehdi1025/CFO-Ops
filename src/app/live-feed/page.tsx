import { LiveFeedClient } from "@/components/live-feed/live-feed-client";
import { LiveFeedEmptyRadar } from "@/components/live-feed/live-feed-empty-radar";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LiveFeedPage() {
  const reports = await prisma.report.findMany({
    /** `date` = horodatage de création du rapport en base (équivalent « createdAt »). */
    orderBy: { date: "desc" },
    where: {
      developer: {
        in: TRACKED_DEVELOPERS.map((d) => d.login),
      },
    },
  });

  const serialized = reports.map((r) => ({
    id: r.id,
    date: r.date.toISOString(),
    content: r.content,
    score: r.score,
    status: r.status,
    developer: r.developer,
    energyLevel: r.energyLevel,
    fatigueState: r.fatigueState,
  }));

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-8 sm:py-14 lg:px-14 lg:py-16">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(16,185,129,0.08),transparent_55%),radial-gradient(ellipse_70%_50%_at_100%_40%,rgba(56,189,248,0.06),transparent_50%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-3xl">
        <header className="mb-14 space-y-4 border-b border-white/10 pb-10 text-center sm:text-left">
          <p className="text-[11px] font-semibold uppercase tracking-[0.42em] text-emerald-400/85">
            Flux temps réel
          </p>
          <h1 className="bg-gradient-to-br from-foreground via-foreground to-muted-foreground bg-clip-text text-3xl font-semibold tracking-tight text-transparent sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">
            Live Feed
          </h1>
          <p className="mx-auto max-w-xl text-pretty text-sm leading-relaxed text-muted-foreground sm:mx-0 lg:text-base">
            Chronologie des audits pour{" "}
            <span className="text-foreground/90">ramzikheli-design</span> et{" "}
            <span className="text-foreground/90">Salaheddine-Djm</span> — synthèses IA,
            scores et signaux de fatigue.
          </p>
        </header>

        {serialized.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
            <LiveFeedEmptyRadar />
          </div>
        ) : (
          <LiveFeedClient reports={serialized} />
        )}
      </div>
    </div>
  );
}
