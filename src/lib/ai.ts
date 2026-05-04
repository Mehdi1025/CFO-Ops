import Groq from "groq-sdk";

const MODEL = "llama-3.3-70b-versatile";

const MAX_MINUTES = 10080;

export type WeeklyPushContext = {
  historiqueSemaine: string;
  heurePushJour: string;
};

export function buildDeveloperAuditPrompt(
  developerLogin: string,
  pushContext: WeeklyPushContext,
): string {
  const { historiqueSemaine, heurePushJour } = pushContext;
  return (
    `Tu es le Superviseur IA du projet « Mini CFO Digital » (suivi des développeurs Ramzi et Salah dans ce dépôt). ` +
    `Tu audites ici le développeur ${developerLogin}. ` +
    `Tu juges le **code livré dans ce diff** exclusivement à l’aune des **objectifs produit du MVP** : pilotage financier et santé d’entreprise.\n\n` +
    `### Priorités de notation — High Impact (seules bases pour impactScore)\n` +
    `1) **Gestion Stripe** : webhooks fiables ; abonnements avec états métier clairs (**Actif**, **En retard**, **Annulé**) et transitions cohérentes.\n` +
    `2) **Formules financières** : **Churn mensuel**, **ARPU**, **CAC**, **LTV** ; le **CAC** et tout ratio doit gérer explicitement les **divisions par zéro** (nouveaux clients = 0, dénominateurs vides → garde-fous, fallback documenté dans le code ou valeurs sûres).\n` +
    `3) **Structure des données** : montants monétaires avec précision appropriée (**DECIMAL(15,2)** ou équivalent strict selon la stack, ex. Decimal Prisma / numeric SQL, pas de float pour l’argent) ; **filtrage strict par user_id** sur les données sensibles / financières.\n` +
    `4) **Score de santé** : calcul d’une **note sur 100** qui **combine explicitement marge et croissance** (pondération ou formule claire dans le diff ou composants concernés).\n\n` +
    `### impactScore (int 0–100, UNIQUEMENT selon ces quatre priorités)\n` +
    `Ne tiens **pas** compte d’autres sujets (cosmétique, refactor hors périmètre CFO, typos) pour impactScore.\n` +
    `— Push qui **implémente ou renforce nettement** au moins une priorité (preuve dans le diff) : **80–100** selon l’ampleur, la criticité et la qualité par rapport au MVP.\n` +
    `— Push **sans lien direct** avec ces quatre axes : **5–20**.\n` +
    `— Contribution **partielle ou préparatoire** (fondations utiles mais incomplètes par rapport aux priorités) : **21–79**, justifié précisément dans impactRationale.\n\n` +
    `### Scores pilier MVP (ints 0–100, obligatoires — basés uniquement sur la preuve dans CE diff)\n` +
    `Chaque score mesure l’implémentation **réelle** observée dans le code pour ce push (pas une supposition hors diff).\n` +
    `— **mvpBrickAuth** : sessions / auth, JWT ou équivalent, isolation **user_id** sur données sensibles.\n` +
    `— **mvpBrickStripe** : intégration Stripe, webhooks, états d’abonnement (**Actif**, **En retard**, **Annulé**).\n` +
    `— **mvpBrickKpi** : churn mensuel, ARPU, CAC, LTV ; **DECIMAL(15,2)** ou équivalent pour l’argent ; garde-fous **division par zéro**.\n` +
    `— **mvpBrickAdmin** : interface pilotage (admin/CFO), alertes, **score de santé sur 100** (marge + croissance) si présent dans le diff.\n` +
    `Si le diff ne touche pas un pilier, le score de ce pilier peut être **faible** ou **0** selon l’absence de signal.\n\n` +
    `### projectProgress (int 0–100, obligatoire)\n` +
    `Estime le **pourcentage de complétion globale du MVP Mini CFO Digital** au vu du diff et de ce qu’il révèle sur l’implémentation des quatre priorités (pas seulement ce commit isolément si le diff montre une vue représentative).\n` +
    `0 = rien d’exploitable sur ces axes ; 100 = les quatre priorités sont couvertes de façon robuste dans ce que tu observes.\n\n` +
    `Tu analyses aussi en CTO : le développeur doit utiliser des outils IA (Copilot/Cursor). ` +
    `Estime le temps en minutes qu'il a réellement passé (estimatedTime) et le temps que cette tâche aurait dû prendre au maximum avec l'aide de l'IA (expectedAiTime). ` +
    `Chaque commit est horodaté (fuseau affiché). ` +
    `Historique des heures de push sur les 7 derniers jours (rapports en base) : ${historiqueSemaine}. ` +
    `Heure du push d'aujourd'hui (commit le plus récent dans cette fenêtre d'audit) : ${heurePushJour}. ` +
    `Sachant qu'il ne fait généralement qu'un push par jour, analyse sa régularité et ses horaires sur la semaine pour déduire son état de fatigue : ` +
    `— Pushs réguliers à des heures normales (17h-19h) → energyLevel élevé (80-100), fatigueState "calm". ` +
    `— Tendance à pousser de plus en plus tard (après 20h-21h) → energyLevel (40-70), fatigueState "warning". ` +
    `— Pushs tardifs répétés (après 23h/minuit) → energyLevel (10-30), fatigueState "boiling". ` +
    `Les commits détaillés ci-dessous complètent ce contexte.\n\n` +
    `Réponds en JSON strict avec exactement ces clés : ` +
    `score (int 0-100, qualité globale du livrable et risques), summary (string), content (string, markdown avec les détails), estimatedTime (int), expectedAiTime (int), ` +
    `energyLevel (int 0-100, 100 = reposé, 10 = épuisé), ` +
    `fatigueState (string, STRICTEMENT une seule valeur parmi : calm, warning, boiling), ` +
    `nightCommits (int, nombre de commits dont l'horodatage est après 20h00 heure locale du timestamp affiché dans les diffs), ` +
    `healthRecommendation (string : conseil court au manager, incluant la tendance horaire si pertinent), ` +
    `projectProgress (int 0-100 : complétion estimée du MVP selon les quatre priorités ci-dessus), ` +
    `mvpBrickAuth (int 0-100), mvpBrickStripe (int 0-100), mvpBrickKpi (int 0-100), mvpBrickAdmin (int 0-100), ` +
    `impactScore (int 0-100 : valeur de CE push **uniquement** selon les quatre priorités High Impact), ` +
    `impactRationale (string court en français : quelles priorités sont touchées, comment, et pourquoi cet impactScore — sans autres critères), ` +
    `technicalDebt (boolean : true si ce push ajoute ou aggrave nettement la dette technique — raccourcis dangereux, absence de garde-fous sur zone critique, TODO « hack » évidents dans le diff).`
  );
}

export function createGroqClient(apiKey?: string): Groq {
  const key = apiKey ?? process.env.GROQ_API_KEY;
  if (!key?.trim()) {
    throw new Error("GROQ_API_KEY is not set");
  }
  return new Groq({ apiKey: key });
}

export type AuditAnalysisResult = {
  score: number;
  summary: string;
  content: string;
  estimatedTime: number;
  expectedAiTime: number;
  energyLevel: number;
  fatigueState: "calm" | "warning" | "boiling";
  nightCommits: number;
  healthRecommendation: string;
  /** Estimation 0–100 de la complétion du MVP (priorités Mini CFO Digital). */
  projectProgress: number;
  /** Valeur du push (0–100), uniquement selon les priorités High Impact. */
  impactScore: number;
  /** Argumentaire pour la direction (pourquoi cet impact). */
  impactRationale: string;
  /** Dette technique introduite ou aggravée par ce push. */
  technicalDebt: boolean;
  /** Pilier Auth — contrôle sur le diff (0–100). */
  mvpBrickAuth: number;
  mvpBrickStripe: number;
  mvpBrickKpi: number;
  mvpBrickAdmin: number;
};

function stripMarkdownFence(raw: string): string {
  const trimmed = raw.trim();
  const match = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return match ? match[1].trim() : trimmed;
}

function normalizeScoreField(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const n = Number(value.trim().replace(",", "."));
    if (Number.isFinite(n)) return n;
  }
  return null;
}

function normalizeMinutesField(value: unknown): number {
  let n = 0;
  if (typeof value === "number" && Number.isFinite(value)) {
    n = Math.round(value);
  } else if (typeof value === "string") {
    const x = Number(value.trim().replace(",", "."));
    if (Number.isFinite(x)) n = Math.round(x);
  }
  return Math.min(MAX_MINUTES, Math.max(0, n));
}

function normalizeEnergyLevel(value: unknown): number {
  let n = 100;
  if (typeof value === "number" && Number.isFinite(value)) {
    n = Math.round(value);
  } else if (typeof value === "string") {
    const x = Number(value.trim().replace(",", "."));
    if (Number.isFinite(x)) n = Math.round(x);
  }
  return Math.min(100, Math.max(0, n));
}

function normalizeNightCommitsCount(value: unknown): number {
  let n = 0;
  if (typeof value === "number" && Number.isFinite(value)) {
    n = Math.round(value);
  } else if (typeof value === "string") {
    const x = Number(value.trim());
    if (Number.isFinite(x)) n = Math.round(x);
  }
  return Math.min(10_000, Math.max(0, n));
}

function normalizeFatigueState(value: unknown): "calm" | "warning" | "boiling" {
  const s = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (s === "warning" || s === "boiling" || s === "calm") {
    return s;
  }
  return "calm";
}

function normalizeHealthRecommendation(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeProjectProgress(value: unknown): number {
  const n = normalizeScoreField(value);
  if (n === null) {
    throw new SyntaxError(
      'La clé "projectProgress" est absente ou n\'est pas un nombre valide.',
    );
  }
  return Math.min(100, Math.max(0, Math.round(n)));
}

function normalizeImpactScore(value: unknown): number {
  const n = normalizeScoreField(value);
  if (n === null) {
    throw new SyntaxError(
      'La clé "impactScore" est absente ou n\'est pas un nombre valide.',
    );
  }
  return Math.min(100, Math.max(0, Math.round(n)));
}

function normalizeImpactRationale(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim();
}

function normalizeTechnicalDebt(value: unknown): boolean {
  if (typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value !== 0;
  if (typeof value === "string") {
    const s = value.trim().toLowerCase();
    return s === "true" || s === "1" || s === "yes" || s === "oui";
  }
  return false;
}

function normalizeRequiredBrick(value: unknown, key: string): number {
  const n = normalizeScoreField(value);
  if (n === null) {
    throw new SyntaxError(
      `La clé "${key}" est absente ou n'est pas un nombre valide.`,
    );
  }
  return Math.min(100, Math.max(0, Math.round(n)));
}

function assertAuditPayload(parsed: unknown): AuditAnalysisResult {
  if (!parsed || typeof parsed !== "object") {
    throw new SyntaxError("La réponse JSON doit être un objet.");
  }
  const o = parsed as Record<string, unknown>;
  const score = normalizeScoreField(o.score);
  if (score === null) {
    throw new SyntaxError(
      'La clé "score" est absente ou n\'est pas un nombre valide.',
    );
  }
  if (typeof o.summary !== "string") {
    throw new SyntaxError('La clé "summary" est absente ou n\'est pas une chaîne.');
  }
  if (typeof o.content !== "string") {
    throw new SyntaxError('La clé "content" est absente ou n\'est pas une chaîne.');
  }
  const estimatedTime = normalizeMinutesField(o.estimatedTime);
  const expectedAiTime = normalizeMinutesField(o.expectedAiTime);
  const energyLevel = normalizeEnergyLevel(o.energyLevel);
  const fatigueState = normalizeFatigueState(o.fatigueState);
  const nightCommits = normalizeNightCommitsCount(o.nightCommits);
  const healthRecommendation = normalizeHealthRecommendation(o.healthRecommendation);
  const projectProgress = normalizeProjectProgress(o.projectProgress);
  const impactScore = normalizeImpactScore(o.impactScore);
  const impactRationale = normalizeImpactRationale(o.impactRationale);
  const technicalDebt = normalizeTechnicalDebt(o.technicalDebt);
  const mvpBrickAuth = normalizeRequiredBrick(o.mvpBrickAuth, "mvpBrickAuth");
  const mvpBrickStripe = normalizeRequiredBrick(o.mvpBrickStripe, "mvpBrickStripe");
  const mvpBrickKpi = normalizeRequiredBrick(o.mvpBrickKpi, "mvpBrickKpi");
  const mvpBrickAdmin = normalizeRequiredBrick(o.mvpBrickAdmin, "mvpBrickAdmin");

  return {
    score,
    summary: o.summary,
    content: o.content,
    estimatedTime,
    expectedAiTime,
    energyLevel,
    fatigueState,
    nightCommits,
    healthRecommendation,
    projectProgress,
    impactScore,
    impactRationale,
    technicalDebt,
    mvpBrickAuth,
    mvpBrickStripe,
    mvpBrickKpi,
    mvpBrickAdmin,
  };
}

export function parseAuditJson(text: string): AuditAnalysisResult {
  const prepared = stripMarkdownFence(text);
  let parsed: unknown;
  try {
    parsed = JSON.parse(prepared);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new SyntaxError(`JSON.parse a échoué : ${msg}`);
  }
  return assertAuditPayload(parsed);
}

export async function auditDiffWithGroq(
  client: Groq,
  diffText: string,
  developerLogin: string,
  weeklyPushContext: WeeklyPushContext,
): Promise<AuditAnalysisResult> {
  const instruction = buildDeveloperAuditPrompt(developerLogin, weeklyPushContext);
  const userContent = `${instruction}\n\n---\n\nVoici les changements (diffs Git consolidés) :\n\n${diffText}`;

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: userContent }],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });

  const raw = completion.choices[0]?.message?.content;
  if (raw == null || raw === "") {
    throw new Error("Réponse Groq vide (aucun contenu dans choices[0].message.content).");
  }

  return parseAuditJson(raw);
}
