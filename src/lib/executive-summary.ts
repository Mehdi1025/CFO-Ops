import { createGroqClient } from "@/lib/ai";
import { TRACKED_DEVELOPERS } from "@/lib/developers";
import { parseStoredReportContent } from "@/lib/report-content";

const MODEL = "llama-3.3-70b-versatile";

export type FatigueState = "calm" | "warning" | "boiling";

export type ExecutiveEnergySlice = {
  login: string;
  label: string;
  energyLevel: number;
  fatigueState: FatigueState;
};

export type ExecutiveValuePoint = {
  label: string;
  iso: string;
  /** Somme des impactScore du jour (valeur livrée agrégée). */
  value: number;
};

export type ExecutiveDashboardDTO = {
  energy: ExecutiveEnergySlice[];
  mvpPercent: number;
  liveTitles: string[];
  riskActive: boolean;
  riskReasons: string[];
  valueSeries: ExecutiveValuePoint[];
  strategicNextStep: string;
  strategicSource: "groq" | "heuristic";
};

function stripFence(raw: string): string {
  const t = raw.trim();
  const m = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return m ? m[1].trim() : t;
}

function normalizeFatigue(v: string): FatigueState {
  const s = v.trim().toLowerCase();
  if (s === "warning" || s === "boiling" || s === "calm") return s;
  return "calm";
}

function latestReportForDeveloper<
  T extends { developer: string; date: Date },
>(rows: T[], login: string): T | undefined {
  return rows.filter((r) => r.developer === login).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )[0];
}

function heuristicStrategicStep(mvpPercent: number, corpus: string): string {
  const c = corpus.toLowerCase();
  if (mvpPercent < 35)
    return "Priorité : sécuriser Auth, Stripe et KPI minimaux avant d’élargir le périmètre fonctionnel.";
  if (!/\bltv\b/.test(c) && mvpPercent >= 40)
    return "Il manque encore une implémentation claire du LTV dans le module financier — verrouiller la formule et les garde-fous.";
  if (!/webhook|stripe-signature/.test(c))
    return "Prochaine étape stratégique : finaliser les webhooks Stripe et la synchronisation des états d’abonnement.";
  if (!/user_id|tenant/.test(c))
    return "Renforcer le filtrage strict par user_id sur les enregistrements financiers pour la conformité multi-tenant.";
  return "Consolider les tests bout-en-bout sur le parcours billing et le tableau de bord CFO avant revue direction.";
}

export async function fetchExecutiveStrategicGroq(params: {
  mvpPercent: number;
  corpusSnippet: string;
}): Promise<string | null> {
  if (!process.env.GROQ_API_KEY?.trim()) return null;

  const prompt =
    `Tu es le conseiller stratégique CTO/CFO du projet « Mini CFO Digital ».\n` +
    `MVP estimé à environ ${params.mvpPercent}% (agrégats audits).\n` +
    `Extraits récents des audits :\n${params.corpusSnippet.slice(0, 4500)}\n\n` +
    `Une seule phrase courte en français : la prochaine étape stratégique prioritaire (manque concret vs cahier Stripe / KPI / Auth). ` +
    `Réponds JSON strict : { "nextStep": "..." }`;

  try {
    const client = createGroqClient();
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      temperature: 0.25,
    });
    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) return null;
    const parsed = JSON.parse(stripFence(raw)) as Record<string, unknown>;
    const n = parsed.nextStep;
    return typeof n === "string" && n.trim() ? n.trim() : null;
  } catch {
    return null;
  }
}

export async function buildExecutiveDashboardDTO(
  reports: Array<{
    date: Date;
    developer: string;
    content: string;
    impactScore: number;
    projectProgress: number;
    technicalDebt: boolean;
    status: string;
    energyLevel: number;
    fatigueState: string;
  }>,
): Promise<ExecutiveDashboardDTO> {
  const trackedLogins = new Set<string>(
    TRACKED_DEVELOPERS.map((d) => d.login),
  );
  const scoped = reports.filter((r) => trackedLogins.has(r.developer));

  const energy: ExecutiveEnergySlice[] = TRACKED_DEVELOPERS.map((dev) => {
    const latest = latestReportForDeveloper(scoped, dev.login);
    return {
      login: dev.login,
      label: dev.label,
      energyLevel: latest?.energyLevel ?? 100,
      fatigueState: normalizeFatigue(latest?.fatigueState ?? "calm"),
    };
  });

  const pgVals = scoped.map((r) => r.projectProgress).filter((p) => p > 0);
  const mvpPercent =
    pgVals.length > 0
      ? Math.round(pgVals.reduce((a, b) => a + b, 0) / pgVals.length)
      : 0;

  const liveTitles = [...scoped]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3)
    .map((r) => {
      const { summary } = parseStoredReportContent(r.content);
      const line = summary.split(/\n/)[0]?.trim() || summary.trim();
      return line.length > 120 ? `${line.slice(0, 117)}…` : line || "(Sans titre)";
    });

  const recentWindow = [...scoped]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 12);

  const riskReasons: string[] = [];
  if (recentWindow.some((r) => r.technicalDebt))
    riskReasons.push("Dette technique signalée sur un audit récent.");
  if (recentWindow.some((r) => r.status === "Alerte"))
    riskReasons.push("Au moins un audit en statut Alerte.");
  if (energy.some((e) => e.fatigueState === "boiling"))
    riskReasons.push("Niveau de fatigue critique détecté sur un développeur.");

  const sortedNewest = [...scoped].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
  const newest = sortedNewest[0];
  if (newest) {
    const daysSince =
      (Date.now() - new Date(newest.date).getTime()) / 86_400_000;
    if (daysSince > 7) {
      riskReasons.push(
        `Aucun audit récent depuis ${Math.floor(daysSince)} j — risque de dérive calendrier.`,
      );
    }
  }

  const riskActive = riskReasons.length > 0;

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 42);
  const byDay = new Map<string, number>();
  for (const r of scoped) {
    if (new Date(r.date) < cutoff) continue;
    const key = new Date(r.date).toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + Math.max(0, r.impactScore));
  }
  const sortedDays = [...byDay.keys()].sort();
  const valueSeries: ExecutiveValuePoint[] = sortedDays.map((iso) => ({
    iso,
    label: new Date(iso + "T12:00:00").toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "short",
    }),
    value: byDay.get(iso) ?? 0,
  }));

  const corpus = scoped
    .slice(0, 25)
    .map((r) => parseStoredReportContent(r.content).summary)
    .join("\n");

  const groqStep = await fetchExecutiveStrategicGroq({
    mvpPercent,
    corpusSnippet: corpus,
  });
  const strategicNextStep =
    groqStep ?? heuristicStrategicStep(mvpPercent, corpus);

  return {
    energy,
    mvpPercent,
    liveTitles,
    riskActive,
    riskReasons,
    valueSeries,
    strategicNextStep,
    strategicSource: groqStep ? "groq" : "heuristic",
  };
}
