import { ExecutiveDashboardView } from "@/components/admin/executive-dashboard-view";
import { buildExecutiveDashboardDTO } from "@/lib/executive-summary";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const reports = await prisma.report.findMany({
    orderBy: { date: "desc" },
    select: {
      date: true,
      developer: true,
      content: true,
      impactScore: true,
      projectProgress: true,
      technicalDebt: true,
      status: true,
      energyLevel: true,
      fatigueState: true,
    },
  });

  const dto = await buildExecutiveDashboardDTO(reports);

  return <ExecutiveDashboardView data={dto} />;
}
