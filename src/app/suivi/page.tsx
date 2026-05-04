import { AdminDashboard } from "@/components/admin/admin-dashboard";
import type { DeveloperTabData } from "@/components/admin/admin-dashboard";
import type { ScoreChartPoint } from "@/components/admin/score-area-chart";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function buildChartDataForReports(
  reports: { date: Date; score: number }[],
): ScoreChartPoint[] {
  const asc = [...reports].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  return asc.map((r) => ({
    label: new Date(r.date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    }),
    score: r.score,
    iso: r.date.toISOString(),
  }));
}

function buildDeveloperTabs(
  rows: Awaited<ReturnType<typeof prisma.report.findMany>>,
): DeveloperTabData[] {
  return TRACKED_DEVELOPERS.map((dev) => {
    const devReports = rows.filter((r) => r.developer === dev.login);
    const chartData = buildChartDataForReports(devReports);

    const reportsSerialized = [...devReports]
      .sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
      )
      .map((r) => ({
        id: r.id,
        date: r.date.toISOString(),
        content: r.content,
        score: r.score,
        status: r.status,
        developer: r.developer,
        estimatedTime: r.estimatedTime,
        expectedAiTime: r.expectedAiTime,
      }));

    const auditsCount = devReports.length;
    const avgScore =
      auditsCount > 0
        ? devReports.reduce((s, r) => s + r.score, 0) / auditsCount
        : null;
    const totalEstimatedMinutes = devReports.reduce(
      (s, r) => s + r.estimatedTime,
      0,
    );
    const totalExpectedAiMinutes = devReports.reduce(
      (s, r) => s + r.expectedAiTime,
      0,
    );
    const alertsCount = devReports.filter((r) => r.status === "Alerte").length;

    return {
      login: dev.login,
      label: dev.label,
      tabValue: dev.tabValue,
      reports: reportsSerialized,
      chartData,
      kpis: {
        avgScore,
        totalEstimatedMinutes,
        totalExpectedAiMinutes,
        alertsCount,
        auditsCount,
      },
    };
  });
}

export default async function SuiviPage() {
  const reports = await prisma.report.findMany({
    orderBy: { date: "desc" },
  });

  const developers = buildDeveloperTabs(reports);

  return <AdminDashboard developers={developers} />;
}
