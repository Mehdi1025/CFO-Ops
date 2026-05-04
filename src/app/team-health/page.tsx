import type { DeveloperHealthProfile } from "@/components/admin/team-health-view";
import { TeamHealthView } from "@/components/admin/team-health-view";
import type { FatigueState } from "@/components/ui/liquid-battery";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import {
  averagePushHourLabel,
  computeScheduleTrendLabel,
} from "@/lib/push-history";
import { prisma } from "@/lib/prisma";
import { parseStoredReportContent } from "@/lib/report-content";

export const dynamic = "force-dynamic";

function normalizeFatigueUi(raw: string | null | undefined): FatigueState {
  const x = (raw ?? "calm").trim().toLowerCase();
  if (x === "warning" || x === "boiling") return x;
  return "calm";
}

function buildScheduleTrendCardValue(
  weekReports: { pushAt: Date | null; date: Date }[],
  healthRecommendation: string | null | undefined,
): string {
  const trend = computeScheduleTrendLabel(weekReports);
  const reco = healthRecommendation?.trim();
  if (!reco) return trend;
  const short =
    reco.length > 160 ? `${reco.slice(0, 157).trim()}…` : reco;
  return `${trend} · ${short}`;
}

function buildProfile(
  login: string,
  label: string,
  latest: {
    content: string;
    score: number;
    status: string;
    energyLevel: number;
    fatigueState: string;
    healthRecommendation: string | null;
  } | null,
  weekReports: { pushAt: Date | null; date: Date }[],
): DeveloperHealthProfile {
  if (!latest) {
    return {
      login,
      displayName: label,
      energyLevel: 100,
      fatigueState: "calm",
      averagePushHour7dLabel: "—",
      scheduleTrendLabel:
        "Pas assez de données — lancez plusieurs audits après les pushes quotidiens.",
      qualityImpact:
        "Aucun audit enregistré pour ce profil — impossible d'évaluer la qualité récente.",
      aiRecommendation:
        "Lancez « Audit du jour » depuis le tableau de bord après des commits sur les dernières 24 h.",
    };
  }

  const { summary } = parseStoredReportContent(latest.content);
  const sum = summary.trim();
  const sumShort =
    sum.length > 180 ? `${sum.slice(0, 180).trim()}…` : sum;

  const recoFull =
    latest.healthRecommendation?.trim() ||
    (sumShort ? sumShort : "Voir le détail du rapport sur le dashboard.");

  return {
    login,
    displayName: label,
    energyLevel: Math.min(100, Math.max(0, Math.round(latest.energyLevel))),
    fatigueState: normalizeFatigueUi(latest.fatigueState),
    averagePushHour7dLabel: averagePushHourLabel(weekReports),
    scheduleTrendLabel: buildScheduleTrendCardValue(
      weekReports,
      latest.healthRecommendation,
    ),
    qualityImpact: `${latest.score}/100 (${latest.status})${
      sumShort ? ` · ${sumShort}` : ""
    }`,
    aiRecommendation: recoFull,
  };
}

export default async function TeamHealthPage() {
  const [ramziDev, salahDev] = TRACKED_DEVELOPERS;

  const [ramziWeek, salahWeek] = await Promise.all([
    prisma.report.findMany({
      where: { developer: ramziDev.login },
      orderBy: { date: "desc" },
      take: 7,
      select: {
        pushAt: true,
        date: true,
        content: true,
        score: true,
        status: true,
        energyLevel: true,
        fatigueState: true,
        healthRecommendation: true,
      },
    }),
    prisma.report.findMany({
      where: { developer: salahDev.login },
      orderBy: { date: "desc" },
      take: 7,
      select: {
        pushAt: true,
        date: true,
        content: true,
        score: true,
        status: true,
        energyLevel: true,
        fatigueState: true,
        healthRecommendation: true,
      },
    }),
  ]);

  const ramziLatest = ramziWeek[0] ?? null;
  const salahLatest = salahWeek[0] ?? null;

  const ramziForAvg = ramziWeek.map((r) => ({ pushAt: r.pushAt, date: r.date }));
  const salahForAvg = salahWeek.map((r) => ({ pushAt: r.pushAt, date: r.date }));

  const profiles: [DeveloperHealthProfile, DeveloperHealthProfile] = [
    buildProfile(
      ramziDev.login,
      ramziDev.label,
      ramziLatest,
      ramziForAvg,
    ),
    buildProfile(
      salahDev.login,
      salahDev.label,
      salahLatest,
      salahForAvg,
    ),
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_50%_-18%,rgba(59,130,246,0.14),transparent_52%),radial-gradient(ellipse_85%_55%_at_100%_45%,rgba(139,92,246,0.09),transparent_48%),radial-gradient(ellipse_70%_45%_at_0%_85%,rgba(34,211,238,0.07),transparent_42%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.45)_100%)]"
        aria-hidden
      />
      <div className="relative z-[1]">
        <TeamHealthView profiles={profiles} />
      </div>
    </div>
  );
}
