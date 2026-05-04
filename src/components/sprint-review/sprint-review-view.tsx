"use client";

import { StickyScrollReveal } from "@/components/ui/sticky-scroll-reveal";
import { Button } from "@/components/ui/button";
import type {
  ChecklistKey,
  ChecklistStatus,
  SprintReviewPayload,
} from "@/lib/sprint-review-insights";
import { CHECKLIST_LABELS } from "@/lib/sprint-review-insights";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { jsPDF } from "jspdf";
import {
  CheckCircle2,
  Clock,
  Download,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useCallback } from "react";

const ORDER: ChecklistKey[] = ["stripe", "kpi", "admin", "security"];

function statusIcon(status: ChecklistStatus): string {
  if (status === "done") return "✅";
  if (status === "progress") return "⏳";
  return "❌";
}

function statusLucide(status: ChecklistStatus) {
  if (status === "done") return CheckCircle2;
  if (status === "progress") return Clock;
  return XCircle;
}

function statusStyles(status: ChecklistStatus) {
  if (status === "done") return "text-emerald-400 border-emerald-500/30 bg-emerald-500/10";
  if (status === "progress") return "text-amber-300 border-amber-500/25 bg-amber-500/10";
  return "text-red-400 border-red-500/25 bg-red-500/10";
}

export function SprintReviewView({ payload }: { payload: SprintReviewPayload }) {
  const scrollItems = payload.weeklyWins.map((w) => ({
    title: w.headline,
    description: w.detail,
  }));

  const exportPdf = useCallback(() => {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 18;
    let y = 22;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("Sprint Review", margin, y);
    y += 9;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(130);
    doc.text(`Mini CFO Digital · ${payload.weekLabel}`, margin, y);
    doc.setTextColor(0);
    y += 14;

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("MVP Checklist", margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    for (const key of ORDER) {
      const st = payload.checklist[key];
      const line = `${statusIcon(st)} ${CHECKLIST_LABELS[key]}`;
      const wrapped = doc.splitTextToSize(line, 170);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5 + 2;
      const note = payload.checklistNotes[key];
      if (note) {
        doc.setTextColor(90);
        const nw = doc.splitTextToSize(note, 165);
        doc.text(nw, margin + 4, y);
        y += nw.length * 4.5 + 3;
        doc.setTextColor(0);
      }
    }

    y += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Financial precision", margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    const fa = payload.financialAudit;
    doc.text(
      `Churn: ${fa.churnOk ? "OK" : "review"} · CAC: ${fa.cacOk ? "OK" : "review"} · LTV: ${fa.ltvOk ? "OK" : "review"}`,
      margin,
      y,
    );
    y += 8;
    const sumLines = doc.splitTextToSize(fa.summary, 170);
    doc.text(sumLines, margin, y);
    y += sumLines.length * 5 + 6;

    doc.setFont("helvetica", "bold");
    doc.text("Weekly wins", margin, y);
    y += 8;
    doc.setFont("helvetica", "normal");
    for (const w of payload.weeklyWins) {
      const block = doc.splitTextToSize(`• ${w.headline}: ${w.detail}`, 168);
      doc.text(block, margin, y);
      y += block.length * 5 + 4;
      if (y > 270) {
        doc.addPage();
        y = 22;
      }
    }

    doc.save(`sprint-review-${payload.weekLabel.replace(/\s+/g, "_")}.pdf`);
  }, [payload]);

  return (
    <div className="relative min-h-screen bg-black text-zinc-100">
      {payload.mvpObjectivesMet ? (
        <div
          className="pointer-events-none fixed inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(ellipse 85% 55% at 50% -15%, rgba(251,191,36,0.28), transparent 55%), radial-gradient(ellipse 60% 40% at 80% 90%, rgba(245,158,11,0.08), transparent 50%)",
          }}
          aria-hidden
        />
      ) : null}

      <div className="pointer-events-none fixed inset-0 z-[1] opacity-[0.035]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        mixBlendMode: "overlay",
      }} />

      <div className="relative z-[10] mx-auto max-w-6xl px-4 py-14 sm:px-8 lg:py-20">
        <header className="mb-14 flex flex-col gap-8 border-b border-white/[0.06] pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <p className="text-[10px] font-extralight uppercase tracking-[0.42em] text-zinc-500">
              CTO / CFO · Bilan hebdo
            </p>
            <h1 className="bg-gradient-to-br from-white via-zinc-100 to-zinc-600 bg-clip-text text-4xl font-extralight tracking-tight text-transparent sm:text-5xl">
              Sprint Review
            </h1>
            <p className="max-w-xl text-sm font-extralight leading-relaxed text-zinc-500">
              Synthèse data-driven des audits et du diff sur la fenêtre glissante — checklist MVP, rigueur
              financière, et lignes pour la direction.
            </p>
            <p className="text-[11px] font-extralight text-zinc-600">
              {payload.weekLabel} · {payload.reportCount} rapport
              {payload.reportCount !== 1 ? "s" : ""}{" "}
              {payload.aiEnriched ? (
                <span className="text-cyan-400/90">· enrichi IA</span>
              ) : (
                <span className="text-zinc-500">· mode données locales (sans Groq)</span>
              )}
            </p>
          </div>
          <Button
            type="button"
            onClick={exportPdf}
            className="h-12 gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-6 text-sm font-light text-white backdrop-blur-md hover:bg-white/10"
          >
            <Download className="size-4" aria-hidden />
            Générer le PDF de la semaine
          </Button>
        </header>

        {/* MVP Checklist */}
        <section className="mb-20">
          <div className="mb-8 flex items-center gap-3">
            <Sparkles className="size-5 text-amber-400/90" aria-hidden />
            <h2 className="text-lg font-light text-white lg:text-xl">MVP Checklist</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {ORDER.map((key, i) => {
              const st = payload.checklist[key];
              const Icon = statusLucide(st);
              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i, duration: 0.45 }}
                  className={cn(
                    "flex gap-4 rounded-2xl border p-5 backdrop-blur-xl",
                    statusStyles(st),
                  )}
                >
                  <span className="text-2xl leading-none" aria-hidden>
                    {statusIcon(st)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                      <p className="text-sm font-medium text-white">{CHECKLIST_LABELS[key]}</p>
                    </div>
                    <p className="mt-2 text-xs font-extralight leading-relaxed text-zinc-400">
                      {payload.checklistNotes[key]}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Financial audit */}
        <section className="mb-24 rounded-3xl border border-white/[0.07] bg-white/[0.025] p-6 backdrop-blur-2xl sm:p-10">
          <h2 className="text-lg font-light text-white lg:text-xl">Financial Precision Audit</h2>
          <p className="mt-2 max-w-3xl text-xs font-extralight text-zinc-500">
            Vérification de la cohérence des formules (Churn, CAC, LTV) et des garde-fous (ex. nouveaux
            clients = 0), à partir des audits de la période.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {(
              [
                ["Churn", payload.financialAudit.churnOk],
                ["CAC", payload.financialAudit.cacOk],
                ["LTV", payload.financialAudit.ltvOk],
              ] as const
            ).map(([label, ok]) => (
              <span
                key={label}
                className={cn(
                  "rounded-full border px-4 py-2 text-xs font-extralight tracking-wide",
                  ok
                    ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                    : "border-amber-500/35 bg-amber-500/10 text-amber-200",
                )}
              >
                {label} · {ok ? "Conforme (IA)" : "À contrôler"}
              </span>
            ))}
          </div>
          <p className="mt-8 text-sm font-extralight leading-relaxed text-zinc-300">
            {payload.financialAudit.summary}
          </p>
          {payload.financialAudit.recommendations.length > 0 ? (
            <ul className="mt-6 list-inside list-disc space-y-2 text-xs font-extralight text-zinc-400">
              {payload.financialAudit.recommendations.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : null}
        </section>

        {/* Sticky scroll wins */}
        <section className="border-t border-white/[0.06] pt-8">
          <h2 className="mb-4 text-lg font-light text-white lg:text-xl">Réussites de la semaine</h2>
          <p className="mb-10 max-w-2xl text-xs font-extralight text-zinc-500">
            Défilement sticky (style Aceternity) — le panneau de gauche suit la lecture des highlights.
          </p>
          <StickyScrollReveal items={scrollItems} />
        </section>
      </div>
    </div>
  );
}
