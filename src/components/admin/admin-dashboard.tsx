"use client";

import { ScoreAreaChart, type ScoreChartPoint } from "@/components/admin/score-area-chart";
import { AuditButton } from "@/components/AuditButton";
import { ReportMarkdown } from "@/components/ReportMarkdown";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { parseStoredReportContent } from "@/lib/report-content";
import type { LucideIcon } from "lucide-react";
import { Bell, Clock, FileStack, LineChart } from "lucide-react";

export type SerializedReport = {
  id: string;
  date: string;
  content: string;
  score: number;
  status: string;
  developer: string;
  estimatedTime: number;
  expectedAiTime: number;
};

export type DeveloperTabData = {
  login: string;
  label: string;
  tabValue: string;
  reports: SerializedReport[];
  chartData: ScoreChartPoint[];
  kpis: {
    avgScore: number | null;
    totalEstimatedMinutes: number;
    totalExpectedAiMinutes: number;
    alertsCount: number;
    auditsCount: number;
  };
};

type AdminDashboardProps = {
  developers: DeveloperTabData[];
};

function truncateSummary(text: string, max = 96): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max)}…`;
}

function reportNeedsAlertAccent(r: SerializedReport): boolean {
  return r.status === "Alerte" || r.score < 50;
}

/** Affiche une durée en minutes au style FR court (ex. « 4 h », « 1 h 30 »). */
function formatDurationFr(totalMinutes: number): string {
  const n = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(n / 60);
  const m = n % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} h`;
  return `${h} h ${m}`;
}

const cardSurfaceClass =
  "gap-6 overflow-hidden rounded-xl border border-white/10 bg-card/60 py-8 shadow-sm backdrop-blur-[2px] transition-all duration-200 hover:bg-muted/30";

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClassName,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconClassName?: string;
}) {
  return (
    <Card className={cn(cardSurfaceClass)}>
      <CardHeader className="flex flex-row items-start justify-between space-y-0 px-8 pb-2 pt-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon
          className={cn("size-5 shrink-0", iconClassName ?? "text-muted-foreground")}
          aria-hidden
        />
      </CardHeader>
      <CardContent className="px-8 pb-8 pt-0">
        <p className="text-4xl font-bold tracking-tight tabular-nums text-foreground">{value}</p>
        <p className="mt-3 text-sm text-muted-foreground">{subtitle}</p>
      </CardContent>
    </Card>
  );
}

function DeveloperWorkspace({ data }: { data: DeveloperTabData }) {
  const latest = data.reports[0];
  const timeLine = `A passé ${formatDurationFr(data.kpis.totalEstimatedMinutes)} (Attendu : ${formatDurationFr(data.kpis.totalExpectedAiMinutes)})`;

  return (
    <div className="mt-8 space-y-10 outline-none">
      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Score moyen"
          value={
            data.kpis.avgScore !== null ? `${Math.round(data.kpis.avgScore)}/100` : "—"
          }
          subtitle="Sur tous les audits enregistrés pour ce profil"
          icon={LineChart}
          iconClassName="text-emerald-500"
        />
        <KpiCard
          title="Temps estimé vs IA"
          value={
            data.kpis.auditsCount === 0
              ? "—"
              : `${formatDurationFr(data.kpis.totalEstimatedMinutes)}`
          }
          subtitle={
            data.kpis.auditsCount === 0
              ? "Lancez un audit après des commits pour remplir ces indicateurs."
              : timeLine
          }
          icon={Clock}
          iconClassName="text-sky-400"
        />
        <KpiCard
          title="Audits"
          value={`${data.kpis.auditsCount}`}
          subtitle="Nombre de rapports stockés pour ce développeur"
          icon={FileStack}
          iconClassName="text-emerald-500"
        />
        <KpiCard
          title="Alertes"
          value={`${data.kpis.alertsCount}`}
          subtitle="Rapports avec statut Alerte"
          icon={Bell}
          iconClassName={
            data.kpis.alertsCount > 0 ? "text-rose-500" : "text-muted-foreground"
          }
        />
      </div>

      <Card className={cn(cardSurfaceClass)}>
        <CardHeader className="space-y-2 px-8 pb-4 pt-0">
          <CardTitle className="text-base font-semibold text-foreground">
            Évolution du score — {data.label}
          </CardTitle>
          <CardDescription>
            Historique des scores pour @{data.login}.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-8 pb-8 pt-2">
          <ScoreAreaChart data={data.chartData} />
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className={cn(cardSurfaceClass, "lg:col-span-2")}>
          <CardHeader className="space-y-2 px-8 pb-4 pt-0">
            <CardTitle className="text-base font-semibold text-foreground">
              Historique des audits
            </CardTitle>
            <CardDescription>
              Dates, scores, temps réel estimé et temps attendu avec outils IA.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-0">
            {data.reports.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Aucun rapport pour @{data.login}. Les audits individuels apparaîtront après la
                prochaine analyse (commits des dernières 24 h).
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-white/10">
                <Table>
                  <TableHeader>
                    <TableRow className="border-white/10 hover:bg-transparent">
                      <TableHead className="text-sm text-muted-foreground">Statut</TableHead>
                      <TableHead className="text-sm text-muted-foreground">Date</TableHead>
                      <TableHead className="text-right text-sm text-muted-foreground">
                        Score
                      </TableHead>
                      <TableHead className="text-right text-sm text-muted-foreground">
                        Temps réel (est.)
                      </TableHead>
                      <TableHead className="text-right text-sm text-muted-foreground">
                        Avec IA (est.)
                      </TableHead>
                      <TableHead className="min-w-[180px] text-sm text-muted-foreground">
                        Résumé
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.reports.map((r) => {
                      const { summary, detailMarkdown } = parseStoredReportContent(r.content);
                      const excerpt = truncateSummary(summary || detailMarkdown || "—");
                      const alertAccent = reportNeedsAlertAccent(r);
                      return (
                        <TableRow
                          key={r.id}
                          className={cn(
                            "border-white/10 transition-all duration-200 hover:bg-muted/30",
                            alertAccent && "border-t-4 border-t-red-500/80",
                          )}
                        >
                          <TableCell>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                                r.status === "Alerte"
                                  ? "border-rose-500/25 bg-rose-500/10 text-rose-500"
                                  : "border-emerald-500/25 bg-emerald-500/10 text-emerald-500",
                              )}
                            >
                              {r.status === "Alerte" ? (
                                <span className="size-1.5 rounded-full bg-rose-500" />
                              ) : (
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                              )}
                              {r.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm tabular-nums text-muted-foreground">
                            {new Date(r.date).toLocaleString("fr-FR", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </TableCell>
                          <TableCell className="text-right text-sm font-semibold tabular-nums text-foreground">
                            {r.score}
                          </TableCell>
                          <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                            {formatDurationFr(r.estimatedTime)}
                          </TableCell>
                          <TableCell className="text-right text-sm tabular-nums text-muted-foreground">
                            {formatDurationFr(r.expectedAiTime)}
                          </TableCell>
                          <TableCell className="max-w-[280px] whitespace-normal text-sm text-muted-foreground">
                            {excerpt}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card
          className={cn(
            cardSurfaceClass,
            "lg:col-span-1",
            latest && reportNeedsAlertAccent(latest) && "border-t-4 border-t-red-500/80",
          )}
        >
          <CardHeader className="space-y-2 px-8 pb-4 pt-0">
            <CardTitle className="text-base font-semibold text-foreground">
              Dernier rapport (complet)
            </CardTitle>
            <CardDescription>
              Détail Markdown pour @{data.login}.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-8 pt-0">
            {!latest ? (
              <p className="text-sm text-muted-foreground">Aucun rapport disponible.</p>
            ) : (
              <div className="max-h-[560px] overflow-y-auto rounded-xl border border-white/10 bg-muted/10 p-6 transition-all duration-200 hover:bg-muted/20">
                <ReportMarkdown markdown={latest.content} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export function AdminDashboard({ developers }: AdminDashboardProps) {
  const defaultTab = developers[0]?.tabValue ?? "ramzi";

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
      <div className="mx-auto max-w-[1400px] space-y-10">
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground lg:text-3xl">
              Suivi individuel — Performance
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Audits séparés par développeur, scores et estimation du temps réel vs usage IA.
            </p>
          </div>
          <AuditButton className="w-full shrink-0 sm:w-auto sm:items-end" />
        </div>

        <Tabs defaultValue={defaultTab} className="gap-8">
          <TabsList
            variant="line"
            className="w-full justify-start gap-2 border-b border-white/10 bg-transparent p-0 pb-px"
          >
            {developers.map((d) => (
              <TabsTrigger
                key={d.tabValue}
                value={d.tabValue}
                className="rounded-none px-5 pb-3 transition-all duration-200 hover:bg-muted/30 data-[state=inactive]:hover:text-foreground"
              >
                {d.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {developers.map((d) => (
            <TabsContent key={d.tabValue} value={d.tabValue}>
              <DeveloperWorkspace data={d} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
