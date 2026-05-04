import { createGroqClient } from "@/lib/ai";
import { parseStoredReportContent } from "@/lib/report-content";

const MODEL = "llama-3.3-70b-versatile";

export type ChecklistKey = "stripe" | "kpi" | "admin" | "security";

export type ChecklistStatus = "done" | "progress" | "todo";

export const CHECKLIST_LABELS: Record<ChecklistKey, string> = {
  stripe: "Stripe & paiements (webhooks, abonnements)",
  kpi: "KPI financiers (Churn, ARPU, CAC, LTV)",
  admin: "Console Admin / pilotage CFO",
  security: "Sécurité & isolation des données (auth, user_id)",
};

export type SprintFinancialAudit = {
  churnOk: boolean;
  cacOk: boolean;
  ltvOk: boolean;
  summary: string;
  recommendations: string[];
};

export type SprintWin = {
  headline: string;
  detail: string;
};

export type SprintReviewPayload = {
  weekLabel: string;
  reportCount: number;
  checklist: Record<ChecklistKey, ChecklistStatus>;
  checklistNotes: Record<ChecklistKey, string>;
  financialAudit: SprintFinancialAudit;
  weeklyWins: SprintWin[];
  mvpObjectivesMet: boolean;
  /** true si au moins une analyse IA sprint a réussi */
  aiEnriched: boolean;
};

function stripFence(raw: string): string {
  const t = raw.trim();
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return m ? m[1].trim() : t;
}

function normalizeChecklistStatus(v: unknown): ChecklistStatus | null {
  const s = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (s === "done" || s === "terminé" || s === "complete") return "done";
  if (s === "progress" || s === "en cours" || s === "in_progress") return "progress";
  if (s === "todo" || s === "pas commencé" || s === "not_started") return "todo";
  return null;
}

function avg(nums: number[]): number {
  const f = nums.filter((n) => Number.isFinite(n));
  if (f.length === 0) return 0;
  return f.reduce((a, b) => a + b, 0) / f.length;
}

function heuristicChecklist(
  reports: Array<{
    content: string;
    mvpBrickStripe: number;
    mvpBrickKpi: number;
    mvpBrickAdmin: number;
    mvpBrickAuth: number;
  }>,
): {
  checklist: Record<ChecklistKey, ChecklistStatus>;
  notes: Record<ChecklistKey, string>;
} {
  const corpus = reports
    .map((r) => {
      const p = parseStoredReportContent(r.content);
      return `${p.summary}\n${p.detailMarkdown}`;
    })
    .join("\n")
    .toLowerCase();

  const stripeScores = reports.map((r) => r.mvpBrickStripe ?? 0);
  const kpiScores = reports.map((r) => r.mvpBrickKpi ?? 0);
  const adminScores = reports.map((r) => r.mvpBrickAdmin ?? 0);
  const authScores = reports.map((r) => r.mvpBrickAuth ?? 0);

  const sStripe = avg(stripeScores);
  const sKpi = avg(kpiScores);
  const sAdmin = avg(adminScores);
  const sAuth = avg(authScores);

  const secBonus =
    /csrf|jwt|sanitize|permission|bcrypt|argon|helmet|cors|secret|xss/.test(corpus) ? 12 : 0;
  const secEff = Math.min(100, sAuth + secBonus);

  const tier = (x: number): ChecklistStatus =>
    x >= 72 ? "done" : x >= 28 ? "progress" : "todo";

  return {
    checklist: {
      stripe: tier(sStripe),
      kpi: tier(sKpi),
      admin: tier(sAdmin),
      security: tier(secEff),
    },
    notes: {
      stripe: `Moyenne audits mvpBrickStripe : ${Math.round(sStripe)}%`,
      kpi: `Moyenne audits mvpBrickKpi : ${Math.round(sKpi)}%`,
      admin: `Moyenne audits mvpBrickAdmin : ${Math.round(sAdmin)}%`,
      security: `Auth/isolation (~mvpBrickAuth ${Math.round(sAuth)}%) + signaux sécurité dans les audits.`,
    },
  };
}

function heuristicFinancial(corpus: string): SprintFinancialAudit {
  const c = corpus.toLowerCase();
  const hasZeroGuard =
    /dénominateur|divide\s*by\s*zero|division\s+par\s+z|safe\s*div|guard.*0|\?\s*1\s*:/.test(c);
  const hasChurn = /churn/.test(c);
  const hasCac = /\bcac\b/.test(c);
  const hasLtv = /\bltv\b/.test(c);

  return {
    churnOk: !hasChurn || hasZeroGuard || /churn.*formule|formule.*churn/.test(c),
    cacOk: !hasCac || hasZeroGuard,
    ltvOk: !hasLtv || /ltv|lifetime/.test(c),
    summary:
      "Analyse heuristique sur les textes d’audit de la période — pour un verdict IA complet, configurez GROQ_API_KEY.",
    recommendations: hasZeroGuard
      ? []
      : [
          "Vérifier explicitement les garde-fous CAC / churn lorsque les nouveaux clients = 0.",
        ],
  };
}

function parseGroqSprintJson(text: string): Partial<{
  checklist: Record<string, unknown>;
  checklistNotes: Record<string, unknown>;
  financialAudit: Record<string, unknown>;
  weeklyWins: unknown;
}> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFence(text));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object") return null;
  return parsed as Record<string, unknown>;
}

export async function fetchSprintReviewGroq(params: {
  corpus: string;
  avgStripe: number;
  avgKpi: number;
  avgAdmin: number;
  avgAuth: number;
  avgProjectProgress: number;
}): Promise<{
  checklist: Record<ChecklistKey, ChecklistStatus>;
  checklistNotes: Record<ChecklistKey, string>;
  financialAudit: SprintFinancialAudit;
  weeklyWins: SprintWin[];
} | null> {
  if (!process.env.GROQ_API_KEY?.trim()) return null;

  const prompt =
    `Tu rédiges le bilan de sprint pour le CTO/CFO du projet « Mini CFO Digital ».\n` +
    `Période : analyser l’historique ci-dessous (audits de commits / diffs consolidés).\n\n` +
    `### Tâche 1 — MVP Checklist\n` +
    `Pour chaque pilier, état EXACTEMENT l’un de : done | progress | todo\n` +
    `(done = livré de façon exploitable sur la période, progress = partiel, todo = absent ou non démarré).\n` +
    `Piliers : stripe (paiements Stripe, webhooks, abonnements), kpi (Churn, ARPU, CAC, LTV, DECIMAL, division par zéro), admin (console pilotage CFO), security (auth, user_id, exposition données).\n\n` +
    `### Tâche 2 — Financial precision\n` +
    `Vérifie si les extraites laissent penser que Churn, CAC et LTV sont traités avec rigueur (ex. CAC avec nouveaux clients = 0). Réponds churnOk, cacOk, ltvOk (booléens), summary (2–4 phrases), recommendations (tableau de chaînes courtes).\n\n` +
    `### Tâche 3 — Réussites\n` +
    `weeklyWins : tableau de 4 à 8 objets { "headline": "court", "detail": "1–2 phrases" } pour une revue de direction.\n\n` +
    `Réponds en JSON strict avec les clés : checklist (objet stripe,kpi,admin,security), checklistNotes (objet mêmes clés, phrases courtes), financialAudit (objet churnOk,cacOk,ltvOk,summary,recommendations), weeklyWins (tableau).\n\n` +
    `Indicateurs agrégés depuis la base (rapports sur la fenêtre) :\n` +
    `mvpBrickStripe moy. ${Math.round(params.avgStripe)}, mvpBrickKpi moy. ${Math.round(params.avgKpi)}, ` +
    `mvpBrickAdmin moy. ${Math.round(params.avgAdmin)}, mvpBrickAuth moy. ${Math.round(params.avgAuth)}, projectProgress moy. ${Math.round(params.avgProjectProgress)}.\n\n` +
    `--- Contenu audits ---\n${params.corpus.slice(0, 14_000)}`;

  try {
    const client = createGroqClient();
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });
    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) return null;
    const o = parseGroqSprintJson(raw);
    if (!o?.checklist || typeof o.checklist !== "object") return null;

    const ck: Partial<Record<ChecklistKey, ChecklistStatus>> = {};
    const keys: ChecklistKey[] = ["stripe", "kpi", "admin", "security"];
    for (const k of keys) {
      const st = normalizeChecklistStatus((o.checklist as Record<string, unknown>)[k]);
      if (!st) return null;
      ck[k] = st;
    }

    const notesRaw =
      o.checklistNotes && typeof o.checklistNotes === "object"
        ? (o.checklistNotes as Record<string, unknown>)
        : {};
    const checklistNotes = keys.reduce(
      (acc, k) => {
        const v = notesRaw[k];
        acc[k] = typeof v === "string" ? v.trim() : "";
        return acc;
      },
      {} as Record<ChecklistKey, string>,
    );

    const fa = o.financialAudit && typeof o.financialAudit === "object"
      ? (o.financialAudit as Record<string, unknown>)
      : {};
    const recommendations = Array.isArray(fa.recommendations)
      ? (fa.recommendations as unknown[])
          .filter((x): x is string => typeof x === "string")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const financialAudit: SprintFinancialAudit = {
      churnOk: Boolean(fa.churnOk),
      cacOk: Boolean(fa.cacOk),
      ltvOk: Boolean(fa.ltvOk),
      summary: typeof fa.summary === "string" ? fa.summary.trim() : "",
      recommendations,
    };

    const winsRaw = Array.isArray(o.weeklyWins) ? o.weeklyWins : [];
    const weeklyWins: SprintWin[] = [];
    for (const item of winsRaw) {
      if (item && typeof item === "object") {
        const h = (item as Record<string, unknown>).headline;
        const d = (item as Record<string, unknown>).detail;
        if (typeof h === "string" && typeof d === "string" && h.trim()) {
          weeklyWins.push({ headline: h.trim(), detail: d.trim() });
        }
      }
    }
    if (weeklyWins.length === 0) {
      weeklyWins.push({
        headline: "Synthèse sprint",
        detail:
          "Consultez les détails dans les sections checklist et audit financier ci-dessous.",
      });
    }

    return {
      checklist: ck as Record<ChecklistKey, ChecklistStatus>,
      checklistNotes,
      financialAudit,
      weeklyWins,
    };
  } catch (e) {
    console.error("[sprint-review] Groq:", e);
    return null;
  }
}

function weekRangeLabel(start: Date, end: Date): string {
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(d);
  return `${fmt(start)} — ${fmt(end)}`;
}

export async function buildSprintReviewPayload(
  reports: Array<{
    content: string;
    projectProgress: number;
    mvpBrickAuth: number;
    mvpBrickStripe: number;
    mvpBrickKpi: number;
    mvpBrickAdmin: number;
  }>,
  window: { start: Date; end: Date },
): Promise<SprintReviewPayload> {
  const corpus = reports
    .map((r) => {
      const p = parseStoredReportContent(r.content);
      return `${p.summary}\n${p.detailMarkdown}`;
    })
    .join("\n\n");

  const avgStripe = avg(reports.map((r) => r.mvpBrickStripe));
  const avgKpi = avg(reports.map((r) => r.mvpBrickKpi));
  const avgAdmin = avg(reports.map((r) => r.mvpBrickAdmin));
  const avgAuth = avg(reports.map((r) => r.mvpBrickAuth));
  const avgPg = avg(reports.map((r) => r.projectProgress).filter((p) => p > 0));

  const groq = await fetchSprintReviewGroq({
    corpus,
    avgStripe,
    avgKpi,
    avgAdmin,
    avgAuth,
    avgProjectProgress: avgPg,
  });

  const heurCk = heuristicChecklist(reports);
  const checklist = groq?.checklist ?? heurCk.checklist;
  const checklistNotes = { ...heurCk.notes, ...groq?.checklistNotes };

  const financialAudit: SprintFinancialAudit = groq?.financialAudit
    ? {
        ...heuristicFinancial(corpus),
        ...groq.financialAudit,
        summary:
          groq.financialAudit.summary.trim() ||
          heuristicFinancial(corpus).summary,
        recommendations:
          groq.financialAudit.recommendations.length > 0
            ? groq.financialAudit.recommendations
            : heuristicFinancial(corpus).recommendations,
      }
    : heuristicFinancial(corpus);

  let weeklyWins = groq?.weeklyWins?.length ? groq.weeklyWins : [];
  if (weeklyWins.length === 0) {
    weeklyWins = reports.slice(0, 6).map((r, i) => {
      const p = parseStoredReportContent(r.content);
      const head =
        p.summary.split(/[.!?\n]/)[0]?.trim()?.slice(0, 72) || `Rapport ${i + 1}`;
      return {
        headline: head,
        detail:
          p.summary.slice(0, 220) ||
          "Contribution documentée dans les audits de la semaine.",
      };
    });
    if (weeklyWins.length === 0) {
      weeklyWins = [
        {
          headline: "Démarrage du suivi sprint",
          detail:
            "Les bilans détaillés apparaîtront ici après des audits sur la période — lancez POST /api/audit.",
        },
      ];
    }
  }

  const mvpObjectivesMet =
    checklist.stripe === "done" &&
    checklist.kpi === "done" &&
    checklist.admin === "done" &&
    checklist.security === "done";

  return {
    weekLabel: weekRangeLabel(window.start, window.end),
    reportCount: reports.length,
    checklist,
    checklistNotes,
    financialAudit,
    weeklyWins,
    mvpObjectivesMet,
    aiEnriched: groq != null,
  };
}
