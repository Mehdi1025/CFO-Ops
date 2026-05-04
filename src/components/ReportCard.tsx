import type { Report } from "@/app/generated/prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { ReportMarkdown } from "@/components/ReportMarkdown";
import { parseStoredReportContent } from "@/lib/report-content";
import { Activity, ChevronDown, ShieldAlert } from "lucide-react";

function scoreDisplayClass(score: number): string {
  if (score > 80) return "text-emerald-400 drop-shadow-[0_0_24px_rgba(52,211,153,0.25)]";
  if (score >= 50) return "text-amber-400 drop-shadow-[0_0_24px_rgba(251,191,36,0.2)]";
  return "text-red-400 drop-shadow-[0_0_24px_rgba(248,113,113,0.25)]";
}

function formatReportDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function ReportCard({ report }: { report: Report }) {
  const { summary, detailMarkdown } = parseStoredReportContent(report.content);
  const displaySummary =
    summary.trim() ||
    (detailMarkdown.slice(0, 280) + (detailMarkdown.length > 280 ? "…" : ""));

  return (
    <Card className="border-white/[0.08] bg-card/50 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.65)] ring-1 ring-white/[0.03] backdrop-blur-md transition hover:border-white/[0.12] hover:bg-card/65">
      <CardHeader className="gap-4 border-b border-white/[0.06] pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardDescription className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Rapport audit
            </CardDescription>
            <time
              dateTime={report.date.toISOString()}
              className="block text-sm font-medium text-foreground"
            >
              {formatReportDate(report.date)}
            </time>
          </div>
          {report.status === "Alerte" ? (
            <div
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-red-300"
              title="Alerte"
            >
              <ShieldAlert className="size-3.5" aria-hidden />
              Alerte
            </div>
          ) : (
            <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
              OK
            </span>
          )}
        </div>

        <div className="flex items-end gap-3 pt-1">
          <Activity
            className="size-8 shrink-0 text-[var(--tracing-from)] opacity-90"
            aria-hidden
            strokeWidth={1.75}
          />
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-5xl font-bold tabular-nums tracking-tight leading-none ${scoreDisplayClass(report.score)}`}
            >
              {report.score}
            </span>
            <span className="pb-1 text-lg font-medium text-muted-foreground">/100</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-5">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            Résumé
          </p>
          <p className="text-base leading-relaxed text-foreground/95">{displaySummary}</p>
        </div>

        {detailMarkdown.trim() ? (
          <details className="group rounded-lg border border-white/[0.06] bg-muted/20 transition open:border-white/[0.1] open:bg-muted/30">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
              <span>Analyse détaillée</span>
              <ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" aria-hidden />
            </summary>
            <div className="border-t border-white/[0.06] px-3 py-4">
              <ReportMarkdown markdown={detailMarkdown} />
            </div>
          </details>
        ) : null}
      </CardContent>
    </Card>
  );
}
