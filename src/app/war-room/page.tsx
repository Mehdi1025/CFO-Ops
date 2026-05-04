import { WarRoomView } from "@/components/war-room/war-room-view";
import { buildWarRoomPayload } from "@/lib/war-room-insights";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function WarRoomPage() {
  const reports = await prisma.report.findMany({
    orderBy: { date: "desc" },
    take: 36,
    select: {
      content: true,
      estimatedTime: true,
      impactScore: true,
      technicalDebt: true,
      projectProgress: true,
      mvpBrickAuth: true,
      mvpBrickStripe: true,
      mvpBrickKpi: true,
      mvpBrickAdmin: true,
    },
  });

  const payload =
    reports.length === 0
      ? {
          bricks: {
            auth: { label: "Auth & accès", percent: 0 },
            stripe: { label: "Stripe & paiements", percent: 0 },
            kpi: { label: "KPI & formules", percent: 0 },
            admin: { label: "Console Admin / CFO", percent: 0 },
          },
          mvpOverallPercent: 0,
          nextBigTask:
            "Prochaine étape : lancer un audit (POST /api/audit) pour alimenter la War Room avec les derniers diffs.",
          nextBigTaskSource: "heuristic" as const,
          debtVsValue: { debtMinutes: 0, valueMinutes: 0 },
          alerts: { active: false, messages: [] as string[] },
          reportCount: 0,
          latestProjectProgress: null as number | null,
          mvpProgressSource: "none" as const,
          brickDetailAvailable: false,
        }
      : await buildWarRoomPayload(reports);

  return <WarRoomView payload={payload} />;
}
