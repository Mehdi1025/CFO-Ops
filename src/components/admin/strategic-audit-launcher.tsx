"use client";

import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Cpu } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const STRATEGIC_AUDIT_PRIORITIES_HINT =
  "L'IA va évaluer la conformité avec le module Stripe, les formules ARPU/LTV et la structure de la base de données.";

type AuditResponseBody = {
  reports?: Array<{ projectProgress?: number }>;
  mvpAggregatePercent?: number;
  message?: string;
  error?: string;
};

function AuditScanOverlay({
  open,
  progress,
}: {
  open: boolean;
  progress: number;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[600] flex flex-col items-center justify-center bg-zinc-950/82 backdrop-blur-md"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Analyse stratégique en cours"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,transparent_0%,rgba(6,182,212,0.06)_42%,transparent_62%)]"
          animate={{ opacity: [0.5, 0.92, 0.5] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 mb-14 flex size-[min(72vw,320px)] items-center justify-center">
        <div className="absolute inset-0 rounded-full border border-emerald-500/20 shadow-[0_0_60px_rgba(16,185,129,0.08)]" />
        <div className="absolute inset-[12%] rounded-full border border-cyan-500/15" />
        <div className="absolute inset-[24%] rounded-full border border-fuchsia-500/10" />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[46%] w-[2px] rounded-full bg-gradient-to-b from-emerald-400 via-cyan-300/80 to-transparent"
          style={{
            marginLeft: "-1px",
            marginTop: "-46%",
            transformOrigin: "50% 100%",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 3.1, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[46%] w-[2px] rounded-full bg-gradient-to-b from-fuchsia-400/70 via-transparent to-transparent opacity-70"
          style={{
            marginLeft: "-1px",
            marginTop: "-46%",
            transformOrigin: "50% 100%",
          }}
          animate={{ rotate: -360 }}
          transition={{ duration: 4.6, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="relative z-10 flex max-w-md flex-col items-center px-6 text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.38em] text-zinc-500">
          Audit stratégique
        </p>
        <p className="mt-4 text-base font-medium tracking-tight text-zinc-100">
          Analyse des commits Ramzi &amp; Salah vs cahier des charges
        </p>
        <p className="mt-2 text-sm tracking-tight text-zinc-500">
          Stripe, KPI (ARPU, LTV, CAC), Auth &amp; isolation des données…
        </p>

        <div className="mt-10 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-zinc-800/90 ring-1 ring-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400"
            initial={{ width: "0%" }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          />
        </div>
        <p className="mt-3 font-mono text-xs tabular-nums tracking-tight text-zinc-500">
          {Math.round(progress)}%
        </p>
      </div>
    </div>
  );
}

export function StrategicAuditLauncher({ className }: { className?: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTicker = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTicker();
  }, [clearTicker]);

  async function executeAudit() {
    setConfirmOpen(false);
    setScanOpen(true);
    setProgress(4);
    clearTicker();
    tickRef.current = setInterval(() => {
      setProgress((p) => (p >= 88 ? p : p + Math.random() * 9 + 3));
    }, 380);

    try {
      const res = await fetch("/api/audit", { method: "POST" });
      let body: AuditResponseBody = {};
      try {
        body = (await res.json()) as AuditResponseBody;
      } catch {
        /* ignore */
      }

      clearTicker();
      setProgress(100);
      await new Promise((r) => setTimeout(r, 280));

      if (!res.ok) {
        toast.error(body.error ?? `Erreur ${res.status}`);
        return;
      }

      const created =
        res.status === 201 &&
        Array.isArray(body.reports) &&
        body.reports.length > 0;

      if (created) {
        const pct =
          typeof body.mvpAggregatePercent === "number"
            ? body.mvpAggregatePercent
            : Math.round(
                body.reports!.reduce(
                  (s, r) => s + (r.projectProgress ?? 0),
                  0,
                ) / body.reports!.length,
              );
        toast.success(`Audit terminé : Le MVP est à ${pct}% de complétion`);
      } else if (typeof body.message === "string" && body.message.trim()) {
        toast.info(body.message.trim());
      }

      router.refresh();
    } catch (e) {
      console.error("[StrategicAuditLauncher]", e);
      clearTicker();
      toast.error("Impossible de contacter le serveur.");
    } finally {
      setScanOpen(false);
      setProgress(0);
    }
  }

  return (
    <div className={cn("relative flex flex-col items-center gap-4", className)}>
      <AuditScanOverlay open={scanOpen} progress={progress} />

      <div className="group/strat-tooltip relative flex flex-col items-center">
        <div
          className={cn(
            "pointer-events-none invisible absolute bottom-[calc(100%+12px)] left-1/2 z-30 w-[min(340px,calc(100vw-2rem))] -translate-x-1/2 rounded-xl border border-white/12 bg-zinc-950/95 px-4 py-3 text-center text-xs leading-snug tracking-tight text-zinc-300 opacity-0 shadow-xl backdrop-blur-md transition-[opacity,visibility] duration-200 md:group-hover/strat-tooltip:visible md:group-hover/strat-tooltip:opacity-100",
          )}
          role="tooltip"
        >
          {STRATEGIC_AUDIT_PRIORITIES_HINT}
          <span
            className="absolute left-1/2 top-full -translate-x-1/2 border-[7px] border-transparent border-t-white/12"
            aria-hidden
          />
        </div>

        <ShimmerButton
          type="button"
          disabled={scanOpen}
          onClick={() => setConfirmOpen(true)}
        >
          <Cpu
            className="size-[1.15rem] shrink-0 text-cyan-300 transition-transform duration-500 ease-out group-hover/strategic:rotate-[15deg] group-hover/strategic:-translate-y-px"
            aria-hidden
          />
          Lancer l&apos;Audit Stratégique
        </ShimmerButton>
      </div>

      {confirmOpen ? (
        <div
          className="fixed inset-0 z-[500] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => setConfirmOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setConfirmOpen(false);
          }}
        >
          <div
            className="max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="strategic-audit-confirm-title"
          >
            <HoverBorderGradient
              containerClassName="w-full"
              className="p-6 md:p-8"
              gradientFrom="from-cyan-500/55"
              gradientVia="via-zinc-600/25"
              gradientTo="to-fuchsia-500/55"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-zinc-500">
                Confirmation
              </p>
              <h3
                id="strategic-audit-confirm-title"
                className="mt-3 text-lg font-semibold tracking-tight text-white"
              >
                Lancer l&apos;audit pour Ramzi et Salah&nbsp;?
              </h3>
              <p className="mt-4 text-sm leading-relaxed tracking-tight text-zinc-400">
                {STRATEGIC_AUDIT_PRIORITIES_HINT}
              </p>
              <div className="mt-8 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  className="rounded-lg border border-white/10 px-5 py-2.5 text-sm font-medium tracking-tight text-zinc-300 transition-colors hover:bg-white/5"
                  onClick={() => setConfirmOpen(false)}
                >
                  Annuler
                </button>
                <ShimmerButton type="button" onClick={() => void executeAudit()}>
                  <Cpu className="size-4 text-cyan-200" aria-hidden />
                  Confirmer l&apos;audit
                </ShimmerButton>
              </div>
            </HoverBorderGradient>
          </div>
        </div>
      ) : null}
    </div>
  );
}
