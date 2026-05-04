"use client";

import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { parseStoredReportContent } from "@/lib/report-content";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

export type LiveFeedReportDTO = {
  id: string;
  date: string;
  content: string;
  score: number;
  status: string;
  developer: string;
  energyLevel: number;
  fatigueState: string;
};

function developerBadgeLabel(login: string): string {
  if (login === "legacy") return "Non attribué";
  const known = TRACKED_DEVELOPERS.find((d) => d.login === login);
  return known?.label ?? login;
}

function humanSummary(content: string): string {
  const { summary, detailMarkdown } = parseStoredReportContent(content);
  if (summary.trim()) return summary.trim();
  const first = detailMarkdown.split("\n").find((l) => l.trim());
  return first?.trim() || "Résumé non disponible.";
}

function fatigueCopy(state: string): { label: string; className: string } {
  const s = state.trim().toLowerCase();
  if (s === "boiling") {
    return { label: "Critique", className: "border-rose-500/35 bg-rose-500/15 text-rose-300" };
  }
  if (s === "warning") {
    return { label: "Attention", className: "border-amber-400/35 bg-amber-400/12 text-amber-200" };
  }
  return { label: "Stable", className: "border-emerald-500/35 bg-emerald-500/12 text-emerald-200" };
}

function RadialScoreMini({ score }: { score: number }) {
  const clamped = Math.min(100, Math.max(0, score));
  const size = 52;
  const stroke = 3.5;
  const r = (size - stroke) / 2 - 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  const strokeColor =
    clamped < 50 ? "stroke-rose-400" : clamped < 75 ? "stroke-amber-400" : "stroke-emerald-400";

  return (
    <div className="relative flex size-[52px] shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-white/[0.08]"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className={cn(strokeColor)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="pointer-events-none absolute text-[11px] font-bold tabular-nums text-foreground">
        {clamped}
      </span>
    </div>
  );
}

export function LiveFeedItem({ report, index }: { report: LiveFeedReportDTO; index: number }) {
  const [open, setOpen] = useState(false);
  const summary = humanSummary(report.content);
  const isAlert = report.score < 50 || report.status === "Alerte";
  const fatigue = fatigueCopy(report.fatigueState);
  const timeLabel = new Date(report.date).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const dateShort = new Date(report.date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.07, 0.45),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative"
    >
      <motion.div
        animate={
          isAlert
            ? {
                boxShadow: [
                  "0 0 0 1px rgba(248,113,113,0.22), 0 0 0 0 rgba(239,68,68,0)",
                  "0 0 0 1px rgba(248,113,113,0.35), 0 0 28px 4px rgba(239,68,68,0.18)",
                  "0 0 0 1px rgba(248,113,113,0.22), 0 0 0 0 rgba(239,68,68,0)",
                ],
              }
            : { boxShadow: "0 0 0 1px rgba(255,255,255,0.06)" }
        }
        transition={
          isAlert
            ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.3 }
        }
        className={cn(
          "overflow-hidden rounded-2xl border bg-white/[0.05] backdrop-blur-xl transition-colors duration-300",
          "border-white/10 hover:border-white/[0.14] hover:bg-white/[0.07]",
          isAlert && "border-red-500/30",
        )}
      >
        <div className="px-6 pb-5 pt-6 sm:px-8 sm:pb-6 sm:pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-5">
            <div className="flex flex-col gap-0.5">
              <time
                dateTime={report.date}
                className="font-mono text-lg font-semibold tabular-nums tracking-tight text-foreground"
              >
                {timeLabel}
              </time>
              <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                {dateShort}
              </span>
            </div>
            <span
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold tracking-wide",
                "border-white/10 bg-white/[0.06] text-foreground shadow-inner",
              )}
            >
              {developerBadgeLabel(report.developer)}
            </span>
          </div>

          <h2 className="mt-6 text-pretty text-2xl font-semibold leading-snug tracking-tight text-foreground sm:text-[1.65rem] sm:leading-[1.35]">
            {summary}
          </h2>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="group mt-6 flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-black/10 px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground transition hover:border-white/10 hover:bg-white/[0.04] hover:text-foreground"
            aria-expanded={open}
          >
            <span>Détails techniques</span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:text-foreground",
                open && "rotate-180",
              )}
              aria-hidden
            />
          </button>

          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4 flex flex-wrap items-center gap-6 rounded-xl border border-white/[0.05] bg-black/15 p-5">
                  <div className="flex items-center gap-4">
                    <RadialScoreMini score={report.score} />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Score audit
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {report.score}/100 · {report.status}
                      </p>
                    </div>
                  </div>
                  <div className="h-px w-full bg-white/[0.06] sm:hidden" />
                  <div className="flex flex-1 flex-wrap gap-4 sm:justify-end">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Énergie
                      </p>
                      <p className="mt-1 text-sm font-semibold tabular-nums text-foreground">
                        {report.energyLevel}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Fatigue (IA)
                      </p>
                      <span
                        className={cn(
                          "mt-1 inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
                          fatigue.className,
                        )}
                      >
                        {fatigue.label}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.article>
  );
}
