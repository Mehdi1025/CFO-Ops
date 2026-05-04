import type { GeniusHighlightDTO } from "@/components/team-radar/team-radar-genius-card";
import { TeamRadarView } from "@/components/team-radar/team-radar-view";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { prisma } from "@/lib/prisma";
import { parseStoredReportContent } from "@/lib/report-content";
import {
  buildHeuristicInsights,
  resolveTeamRadarInsights,
} from "@/lib/team-radar-insights";

export const dynamic = "force-dynamic";

function startEndToday(): { start: Date; end: Date } {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

export default async function TeamRadarPage() {
  const [ramziDev, salahDev] = TRACKED_DEVELOPERS;
  const logins = TRACKED_DEVELOPERS.map((d) => d.login);
  const { start, end } = startEndToday();

  const [ramziReport, salahReport, geniusToday] = await Promise.all([
    prisma.report.findFirst({
      where: { developer: ramziDev.login },
      orderBy: { date: "desc" },
    }),
    prisma.report.findFirst({
      where: { developer: salahDev.login },
      orderBy: { date: "desc" },
    }),
    prisma.report.findFirst({
      where: {
        developer: { in: logins },
        date: { gte: start, lte: end },
      },
      orderBy: { score: "desc" },
    }),
  ]);

  const geniusReport =
    geniusToday ??
    (await prisma.report.findFirst({
      where: { developer: { in: logins } },
      orderBy: { score: "desc" },
    }));

  const ramziMd = ramziReport
    ? parseStoredReportContent(ramziReport.content).detailMarkdown ||
      ramziReport.content
    : "";
  const salahMd = salahReport
    ? parseStoredReportContent(salahReport.content).detailMarkdown ||
      salahReport.content
    : "";

  const geniusSummary = geniusReport
    ? parseStoredReportContent(geniusReport.content).summary ||
      geniusReport.content.slice(0, 400)
    : "";
  const geniusScore = geniusReport?.score ?? 0;
  const geniusDeveloper = geniusReport?.developer ?? ramziDev.login;
  const geniusLabel =
    TRACKED_DEVELOPERS.find((d) => d.login === geniusDeveloper)?.label ??
    geniusDeveloper;

  const insights =
    ramziMd.trim() === "" && salahMd.trim() === ""
      ? buildHeuristicInsights({
          ramziMarkdown: "",
          salahMarkdown: "",
          geniusSummary: geniusSummary || "Pas encore de données.",
        })
      : await resolveTeamRadarInsights({
          ramziMarkdown: ramziMd || "(vide)",
          salahMarkdown: salahMd || "(vide)",
          geniusSummary: geniusSummary || "Synthèse indisponible.",
          geniusScore,
          geniusDeveloper: geniusLabel,
        });

  const genius: GeniusHighlightDTO = geniusReport
    ? {
        developerLabel: geniusLabel,
        score: geniusReport.score,
        summary:
          parseStoredReportContent(geniusReport.content).summary.trim() ||
          geniusSummary.slice(0, 320),
        dateIso: geniusReport.date.toISOString(),
      }
    : null;

  return <TeamRadarView insights={insights} genius={genius} />;
}
