"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

type AuditButtonProps = {
  className?: string;
  layout?: "default" | "hero";
};

export function AuditButton({ className, layout = "default" }: AuditButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** Réponse 200 sans nouveau rapport (ex. aucun commit sur 24 h ou auteurs non suivis). */
  const [notice, setNotice] = useState<string | null>(null);

  async function handleAudit() {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const res = await fetch("/api/audit", { method: "POST" });
      let data: {
        message?: string;
        error?: string;
        reports?: unknown[];
      } = {};
      try {
        data = await res.json();
      } catch {
        /* ignore */
      }

      if (!res.ok) {
        setError(data.error ?? `Erreur ${res.status}`);
        return;
      }

      const created =
        res.status === 201 &&
        Array.isArray(data.reports) &&
        data.reports.length > 0;

      if (!created && typeof data.message === "string" && data.message.trim()) {
        setNotice(data.message.trim());
      }

      router.refresh();
    } catch (e) {
      console.error("[AuditButton] fetch:", e);
      setError("Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  const isHero = layout === "hero";

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-3",
        isHero ? "items-center text-center" : "items-stretch sm:w-auto sm:items-end",
        className,
      )}
    >
      <Button
        type="button"
        variant="default"
        size="lg"
        onClick={handleAudit}
        disabled={loading}
        className={cn(
          "w-full whitespace-normal shadow-sm max-sm:min-w-0 sm:w-auto sm:min-w-[200px] sm:whitespace-nowrap",
          isHero && "sm:min-w-[240px]",
        )}
      >
        {loading ? (
          <>
            <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden />
            Analyse de l&apos;IA en cours...
          </>
        ) : (
          <>Lancer l&apos;Audit du Jour</>
        )}
      </Button>
      {error ? (
        <p
          className={cn(
            "w-full text-sm text-destructive max-sm:text-left sm:max-w-md",
            isHero ? "text-center" : "text-left sm:text-right",
          )}
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {notice ? (
        <p
          className={cn(
            "w-full text-pretty text-sm text-amber-600 dark:text-amber-400 max-sm:text-left sm:max-w-md",
            isHero ? "text-center" : "text-left sm:text-right",
          )}
          role="status"
        >
          {notice}
        </p>
      ) : null}
    </div>
  );
}
