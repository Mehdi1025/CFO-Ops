import { ImpactExplorerView } from "@/components/impact-explorer/impact-explorer-view";
import { buildImpactExplorerDTOs } from "@/lib/impact-explorer-utils";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function monthRangeNow(): { start: Date; end: Date; label: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
  const label = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(now);
  return { start, end, label };
}

export default async function ImpactExplorerPage() {
  const { start, end, label } = monthRangeNow();

  const rows = await prisma.report.findMany({
    where: {
      date: {
        gte: start,
        lt: end,
      },
    },
    orderBy: { date: "desc" },
    take: 100,
    select: {
      id: true,
      date: true,
      developer: true,
      score: true,
      content: true,
      impactScore: true,
      impactRationale: true,
      technicalDebt: true,
    },
  });

  const particles = buildImpactExplorerDTOs(rows);

  return <ImpactExplorerView particles={particles} monthLabel={label} />;
}
