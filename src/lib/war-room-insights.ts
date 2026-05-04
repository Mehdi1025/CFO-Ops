import { createGroqClient } from "@/lib/ai";
import { parseStoredReportContent } from "@/lib/report-content";

const GROQ_MODEL = "llama-3.3-70b-versatile";

export type BrickId = "auth" | "stripe" | "kpi" | "admin";

export const BRICK_LABELS: Record<BrickId, string> = {
  auth: "Auth & accès",
  stripe: "Stripe & paiements",
  kpi: "KPI & formules",
  admin: "Console Admin / CFO",
};

export type DebtVsValue = {
  debtMinutes: number;
  valueMinutes: number;
};

/** Répartition du temps estimé : dette (bugs/refactor/hors forte valeur) vs fonctions métier. */
export function computeDebtVsValue(
  reports: Array<{
    estimatedTime: number;
    impactScore: number;
    technicalDebt: boolean;
  }>,
): DebtVsValue {
  let debtMinutes = 0;
  let valueMinutes = 0;
  for (const r of reports) {
    const t = Math.max(0, r.estimatedTime);
    if (t === 0) continue;
    if (r.technicalDebt || r.impactScore < 40) debtMinutes += t;
    else if (!r.technicalDebt && r.impactScore >= 55) valueMinutes += t;
    else {
      debtMinutes += t * 0.5;
      valueMinutes += t * 0.5;
    }
  }
  return { debtMinutes, valueMinutes };
}

export type WarRoomAlert = {
  active: boolean;
  messages: string[];
};

/** Heuristique sur les derniers audits : risques sécurité / erreurs de calcul signalés par le texte. */
export function detectWarRoomAlerts(corpus: string): WarRoomAlert {
  const messages: string[] = [];
  const c = corpus.toLowerCase();

  if (
    /cac\b[^\n]{0,120}(incorrect|erreur|incohérent|sans garde|division)/i.test(corpus) ||
    /erreur.{0,40}cac/i.test(corpus)
  ) {
    messages.push(
      "Signal détecté dans les audits : risque ou erreur sur le calcul du CAC ou les dénominateurs.",
    );
  }
  if (
    /division\s+par\s+z[eé]ro|divide\s+by\s+zero|\/\s*0(?!\d)|dénominateur\s+nul/i.test(corpus)
  ) {
    messages.push(
      "Mention explicite de division par zéro ou dénominateur nul — vérifier les garde-fous métier.",
    );
  }
  if (
    /sql\s*injection|injection\s+sql|xss\b|csrf\b|secret\s+expos|hardcoded.{0,24}(key|secret|token)|apikey\s*=\s*['"]/.test(
      c,
    )
  ) {
    messages.push(
      "Motifs de sécurité sensibles repérés dans le contexte d’audit — revue sécurité recommandée.",
    );
  }
  if (/eval\s*\(|dangerouslysetinnerhtml|innerhtml\s*=/.test(c)) {
    messages.push("Patterns à risque (eval / HTML brut) mentionnés dans les livrables analysés.");
  }

  return { active: messages.length > 0, messages };
}

function heuristicNextTask(bricks: Record<BrickId, number>): string {
  const tasks: { id: BrickId; threshold: number; text: string }[] = [
    {
      id: "auth",
      threshold: 55,
      text: "Prochaine étape : durcir l’auth (sessions, isolation user_id, garde-fous sur les routes sensibles).",
    },
    {
      id: "stripe",
      threshold: 65,
      text: "Prochaine étape : implémenter les webhooks Stripe et les états d’abonnement (Actif, En retard, Annulé).",
    },
    {
      id: "kpi",
      threshold: 60,
      text: "Prochaine étape : verrouiller les KPI (Churn, ARPU, CAC, LTV) avec protections division par zéro et DECIMAL pour l’argent.",
    },
    {
      id: "admin",
      threshold: 55,
      text: "Prochaine étape : enrichir la console Admin / CFO (supervision, alertes, score de santé sur 100).",
    },
  ];
  const sorted = [...tasks].sort((a, b) => bricks[a.id] - bricks[b.id]);
  for (const t of sorted) {
    if (bricks[t.id] < t.threshold) return t.text;
  }
  return "Prochaine étape : industrialiser les tests sur les flux financiers et Stripe avant ouverture MVP.";
}

function stripFence(raw: string): string {
  const t = raw.trim();
  const match = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return match ? match[1].trim() : t;
}

export async function fetchWarRoomNextTaskGroq(params: {
  corpusSnippet: string;
  bricks: Record<BrickId, number>;
}): Promise<string | null> {
  if (!process.env.GROQ_API_KEY?.trim()) return null;

  const brickLine = (Object.keys(params.bricks) as BrickId[])
    .map((id) => `${BRICK_LABELS[id]} ${params.bricks[id]}% (moy. audits IA)`)
    .join(" · ");

  const prompt =
    `Tu es le superviseur produit du MVP « Mini CFO Digital » (Ramzi & Salah).\n` +
    `Scores pilier agrégés depuis les **rapports d’audit IA** en base : ${brickLine}.\n` +
    `Extraits des derniers rapports :\n${params.corpusSnippet.slice(0, 6000)}\n\n` +
    `Réponds en JSON strict avec une seule clé : nextTask (string, une phrase percutante en français commençant par « Prochaine étape : »).`;

  try {
    const client = createGroqClient();
    const completion = await client.chat.completions.create({
      model: GROQ_MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.25,
    });
    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) return null;
    const parsed = JSON.parse(stripFence(raw)) as unknown;
    if (!parsed || typeof parsed !== "object") return null;
    const nextTask = (parsed as Record<string, unknown>).nextTask;
    return typeof nextTask === "string" && nextTask.trim() ? nextTask.trim() : null;
  } catch {
    return null;
  }
}

export type MvpProgressSource = "brick_scores_ia" | "project_progress_only" | "none";

export type WarRoomPayload = {
  bricks: Record<BrickId, { label: string; percent: number }>;
  mvpOverallPercent: number;
  mvpProgressSource: MvpProgressSource;
  /** Les 4 mini-barres reflètent des agrégats IA stockés en base. */
  brickDetailAvailable: boolean;
  nextBigTask: string;
  nextBigTaskSource: "groq" | "heuristic";
  debtVsValue: DebtVsValue;
  alerts: WarRoomAlert;
  reportCount: number;
  latestProjectProgress: number | null;
};

function brickSum(r: {
  mvpBrickAuth: number;
  mvpBrickStripe: number;
  mvpBrickKpi: number;
  mvpBrickAdmin: number;
}): number {
  return r.mvpBrickAuth + r.mvpBrickStripe + r.mvpBrickKpi + r.mvpBrickAdmin;
}

/** Moyenne par pilier sur les audits qui ont au moins un score pilier IA > 0. */
function aggregateBricksFromDb(
  reports: Array<{
    mvpBrickAuth: number;
    mvpBrickStripe: number;
    mvpBrickKpi: number;
    mvpBrickAdmin: number;
  }>,
): { averages: Record<BrickId, number>; count: number } {
  const usable = reports.filter((r) => brickSum(r) > 0);
  if (usable.length === 0) {
    return {
      averages: { auth: 0, stripe: 0, kpi: 0, admin: 0 },
      count: 0,
    };
  }
  const n = usable.length;
  return {
    averages: {
      auth: Math.round(usable.reduce((s, r) => s + r.mvpBrickAuth, 0) / n),
      stripe: Math.round(usable.reduce((s, r) => s + r.mvpBrickStripe, 0) / n),
      kpi: Math.round(usable.reduce((s, r) => s + r.mvpBrickKpi, 0) / n),
      admin: Math.round(usable.reduce((s, r) => s + r.mvpBrickAdmin, 0) / n),
    },
    count: usable.length,
  };
}

export async function buildWarRoomPayload(
  reports: Array<{
    content: string;
    estimatedTime: number;
    impactScore: number;
    technicalDebt: boolean;
    projectProgress: number;
    mvpBrickAuth: number;
    mvpBrickStripe: number;
    mvpBrickKpi: number;
    mvpBrickAdmin: number;
  }>,
): Promise<WarRoomPayload> {
  const corpus = reports
    .map((r) => {
      const { summary, detailMarkdown } = parseStoredReportContent(r.content);
      return `${summary}\n${detailMarkdown}`;
    })
    .join("\n\n");

  const { averages, count } = aggregateBricksFromDb(reports);

  let mvpOverallPercent = 0;
  let mvpProgressSource: MvpProgressSource = "none";
  let brickDetailAvailable = false;

  if (count > 0) {
    brickDetailAvailable = true;
    mvpProgressSource = "brick_scores_ia";
    mvpOverallPercent = Math.round(
      (averages.auth + averages.stripe + averages.kpi + averages.admin) / 4,
    );
  } else {
    const pgVals = reports.map((r) => r.projectProgress).filter((p) => p > 0);
    if (pgVals.length > 0) {
      mvpProgressSource = "project_progress_only";
      mvpOverallPercent = Math.round(
        pgVals.reduce((a, b) => a + b, 0) / pgVals.length,
      );
    }
  }

  const bricks = (Object.keys(BRICK_LABELS) as BrickId[]).reduce(
    (acc, id) => {
      acc[id] = { label: BRICK_LABELS[id], percent: averages[id] };
      return acc;
    },
    {} as Record<BrickId, { label: string; percent: number }>,
  );

  const corpusSnippet = corpus.slice(0, 12000);
  const groqTask = await fetchWarRoomNextTaskGroq({
    corpusSnippet,
    bricks: averages,
  });
  const nextBigTask = groqTask ?? heuristicNextTask(averages);
  const nextBigTaskSource = groqTask ? "groq" : "heuristic";

  const debtVsValue = computeDebtVsValue(reports);
  const alerts = detectWarRoomAlerts(corpus.slice(0, 50_000));

  const latestPg = reports[0]?.projectProgress;

  return {
    bricks,
    mvpOverallPercent,
    mvpProgressSource,
    brickDetailAvailable,
    nextBigTask,
    nextBigTaskSource,
    debtVsValue,
    alerts,
    reportCount: reports.length,
    latestProjectProgress:
      latestPg != null && latestPg > 0 ? latestPg : null,
  };
}
