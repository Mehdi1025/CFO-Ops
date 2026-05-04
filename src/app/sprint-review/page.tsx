import { SprintReviewView } from "@/components/sprint-review/sprint-review-view";
import { buildSprintReviewPayload } from "@/lib/sprint-review-insights";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function rollingWeekWindow(): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 7);
  start.setHours(0, 0, 0, 0);
  return { start, end };
}

export default async function SprintReviewPage() {
  const { start, end } = rollingWeekWindow();

  const reports = await prisma.report.findMany({
    where: {
      date: { gte: start, lte: end },
    },
    orderBy: { date: "desc" },
    select: {
      content: true,
      projectProgress: true,
      mvpBrickAuth: true,
      mvpBrickStripe: true,
      mvpBrickKpi: true,
      mvpBrickAdmin: true,
    },
  });

  const payload = await buildSprintReviewPayload(reports, { start, end });

  return <SprintReviewView payload={payload} />;
}
